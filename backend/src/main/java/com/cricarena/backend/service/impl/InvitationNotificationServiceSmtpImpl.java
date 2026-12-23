package com.cricarena.backend.service.impl;

import com.cricarena.backend.service.InvitationNotificationService;
import jakarta.mail.MessagingException;
import jakarta.mail.internet.MimeMessage;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Primary;
import org.springframework.mail.MailException;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;
import org.springframework.web.util.HtmlUtils;
import tools.jackson.databind.ObjectMapper;

import java.io.IOException;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
import java.time.Duration;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.Map;

/**
 * Dispatches college admin invitations via Brevo HTTPS API (for cloud hosts that block SMTP ports)
 * or SMTP when configured, otherwise delegates to {@link InvitationNotificationServiceDevImpl}.
 */
@Service
@Primary
public class InvitationNotificationServiceSmtpImpl implements InvitationNotificationService {

    private static final Logger log = LoggerFactory.getLogger(InvitationNotificationServiceSmtpImpl.class);
    private static final DateTimeFormatter EXPIRY_FORMATTER = DateTimeFormatter.ofPattern("dd MMM yyyy, hh:mm a");
    private static final String DEFAULT_BREVO_URL = "https://api.brevo.com/v3/smtp/email";

    private final ObjectProvider<JavaMailSender> mailSenderProvider;
    private final InvitationNotificationServiceDevImpl devFallbackService;
    private final String mailUsername;
    private final String mailPassword;
    private final String fromAddress;
    private final String brevoApiKey;
    private final String brevoApiUrl;
    private final HttpClient httpClient;
    private final ObjectMapper objectMapper;

    public InvitationNotificationServiceSmtpImpl(
            ObjectProvider<JavaMailSender> mailSenderProvider,
            InvitationNotificationServiceDevImpl devFallbackService,
            String mailUsername,
            String mailPassword,
            String fromAddress) {
        this(
                mailSenderProvider,
                devFallbackService,
                mailUsername,
                mailPassword,
                fromAddress,
                "",
                DEFAULT_BREVO_URL,
                HttpClient.newBuilder().connectTimeout(Duration.ofSeconds(5)).build()
        );
    }

    @Autowired
    public InvitationNotificationServiceSmtpImpl(
            ObjectProvider<JavaMailSender> mailSenderProvider,
            InvitationNotificationServiceDevImpl devFallbackService,
            @Value("${spring.mail.username:}") String mailUsername,
            @Value("${spring.mail.password:}") String mailPassword,
            @Value("${app.mail.from:}") String fromAddress,
            @Value("${app.brevo.api-key:}") String brevoApiKey,
            @Value("${app.brevo.api-url:" + DEFAULT_BREVO_URL + "}") String brevoApiUrl) {
        this(
                mailSenderProvider,
                devFallbackService,
                mailUsername,
                mailPassword,
                fromAddress,
                brevoApiKey,
                brevoApiUrl,
                HttpClient.newBuilder().connectTimeout(Duration.ofSeconds(5)).build()
        );
    }

    public InvitationNotificationServiceSmtpImpl(
            ObjectProvider<JavaMailSender> mailSenderProvider,
            InvitationNotificationServiceDevImpl devFallbackService,
            String mailUsername,
            String mailPassword,
            String fromAddress,
            String brevoApiKey,
            String brevoApiUrl,
            HttpClient httpClient) {
        this.mailSenderProvider = mailSenderProvider;
        this.devFallbackService = devFallbackService;
        this.mailUsername = mailUsername;
        this.mailPassword = mailPassword;
        this.fromAddress = fromAddress;
        this.brevoApiKey = brevoApiKey;
        this.brevoApiUrl = StringUtils.hasText(brevoApiUrl) ? brevoApiUrl.trim() : DEFAULT_BREVO_URL;
        this.httpClient = httpClient;
        this.objectMapper = new ObjectMapper();
    }

    @Override
    public void sendInvitationEmail(String recipientEmail, String collegeName, String invitationUrl, LocalDateTime expiresAt) {
        String formattedExpiry = expiresAt != null ? expiresAt.format(EXPIRY_FORMATTER) : "24 hours";
        String subject = "CricArena College Admin Invitation — " + collegeName;
        String textBody = buildPlainTextBody(collegeName, invitationUrl, formattedExpiry);
        String htmlBody = buildHtmlBody(collegeName, invitationUrl, formattedExpiry);

        if (StringUtils.hasText(brevoApiKey)) {
            sendViaBrevo(recipientEmail, collegeName, invitationUrl, expiresAt, subject, textBody, htmlBody);
            return;
        }

        JavaMailSender mailSender = mailSenderProvider.getIfAvailable();
        if (mailSender == null || !StringUtils.hasText(mailUsername) || !StringUtils.hasText(mailPassword)) {
            devFallbackService.sendInvitationEmail(recipientEmail, collegeName, invitationUrl, expiresAt);
            return;
        }

        String sender = StringUtils.hasText(fromAddress) ? fromAddress.trim() : mailUsername.trim();

        try {
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, StandardCharsets.UTF_8.name());
            helper.setFrom(sender);
            helper.setTo(recipientEmail);
            helper.setSubject(subject);
            helper.setText(textBody, htmlBody);
            mailSender.send(message);
            log.info("Invitation email sent via SMTP to {} for college {}", recipientEmail, collegeName);
        } catch (MailException | MessagingException ex) {
            // Keep invitation creation non-blocking so Platform Admin still gets the generated URL on error
            log.error("Failed to send SMTP invitation email to {} for college {}: {}",
                    recipientEmail, collegeName, ex.getMessage(), ex);
            devFallbackService.sendInvitationEmail(recipientEmail, collegeName, invitationUrl, expiresAt);
        }
    }

    private void sendViaBrevo(
            String recipientEmail,
            String collegeName,
            String invitationUrl,
            LocalDateTime expiresAt,
            String subject,
            String textBody,
            String htmlBody) {
        String senderEmail = resolvePlainSenderEmail();
        if (!StringUtils.hasText(senderEmail)) {
            log.error("Cannot dispatch Brevo email: APP_MAIL_FROM / SPRING_MAIL_USERNAME is not configured.");
            devFallbackService.sendInvitationEmail(recipientEmail, collegeName, invitationUrl, expiresAt);
            return;
        }

        try {
            Map<String, Object> payload = Map.of(
                    "sender", Map.of("name", "CricArena", "email", senderEmail),
                    "to", List.of(Map.of("email", recipientEmail)),
                    "subject", subject,
                    "htmlContent", htmlBody,
                    "textContent", textBody
            );
            String json = objectMapper.writeValueAsString(payload);

            HttpRequest request = HttpRequest.newBuilder()
                    .uri(URI.create(brevoApiUrl))
                    .timeout(Duration.ofSeconds(8))
                    .header("accept", "application/json")
                    .header("content-type", "application/json")
                    .header("api-key", brevoApiKey.trim())
                    .POST(HttpRequest.BodyPublishers.ofString(json, StandardCharsets.UTF_8))
                    .build();

            HttpResponse<String> response = httpClient.send(request, HttpResponse.BodyHandlers.ofString(StandardCharsets.UTF_8));
            if (response.statusCode() >= 200 && response.statusCode() < 300) {
                log.info("Invitation email sent via Brevo HTTPS API to {} for college {}", recipientEmail, collegeName);
                return;
            }

            log.error("Brevo HTTPS API returned status {} while emailing {} for college {}: {}",
                    response.statusCode(), recipientEmail, collegeName, response.body());
            devFallbackService.sendInvitationEmail(recipientEmail, collegeName, invitationUrl, expiresAt);
        } catch (IOException | RuntimeException ex) {
            log.error("Failed to send invitation email via Brevo HTTPS API to {} for college {}: {}",
                    recipientEmail, collegeName, ex.getMessage(), ex);
            devFallbackService.sendInvitationEmail(recipientEmail, collegeName, invitationUrl, expiresAt);
        } catch (InterruptedException ex) {
            Thread.currentThread().interrupt();
            log.error("Interrupted while sending invitation email via Brevo HTTPS API to {}", recipientEmail, ex);
            devFallbackService.sendInvitationEmail(recipientEmail, collegeName, invitationUrl, expiresAt);
        }
    }

    private String resolvePlainSenderEmail() {
        String raw = StringUtils.hasText(fromAddress) ? fromAddress.trim() : mailUsername.trim();
        if (!StringUtils.hasText(raw)) {
            return "";
        }
        int lt = raw.indexOf('<');
        int gt = raw.indexOf('>');
        if (lt >= 0 && gt > lt) {
            return raw.substring(lt + 1, gt).trim();
        }
        return raw;
    }

    private String buildPlainTextBody(String collegeName, String invitationUrl, String formattedExpiry) {
        return """
                You have been invited as College Admin for %s on CricArena.

                Open the link below to set your password and activate your account:
                %s

                This invitation expires on %s.
                """.formatted(collegeName, invitationUrl, formattedExpiry);
    }

    private String buildHtmlBody(String collegeName, String invitationUrl, String formattedExpiry) {
        String safeCollege = HtmlUtils.htmlEscape(collegeName);
        String safeUrl = HtmlUtils.htmlEscape(invitationUrl);
        String safeExpiry = HtmlUtils.htmlEscape(formattedExpiry);
        return """
                <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 560px; margin: 0 auto; padding: 24px; color: #0f172a; background: #f8fafc;">
                  <div style="background: linear-gradient(135deg, #064E3B 0%%, #0F766E 55%%, #0B1F3A 100%%); padding: 24px; border-radius: 12px 12px 0 0; color: #ffffff;">
                    <h1 style="margin: 0; font-size: 22px; font-weight: 800;">CricArena</h1>
                    <p style="margin: 6px 0 0; font-size: 13px; color: #d1fae5;">College Admin Invitation</p>
                  </div>
                  <div style="background: #ffffff; padding: 24px; border: 1px solid #e2e8f0; border-top: none; border-radius: 0 0 12px 12px;">
                    <p style="margin: 0 0 12px; font-size: 15px; line-height: 1.6;">
                      You have been invited to manage tournaments, teams, and matches for <strong>%s</strong> on CricArena.
                    </p>
                    <p style="margin: 20px 0;">
                      <a href="%s" style="display: inline-block; background: #0F766E; color: #ffffff; text-decoration: none; font-weight: 600; padding: 12px 20px; border-radius: 8px;">
                        Accept Invitation &amp; Activate Account
                      </a>
                    </p>
                    <p style="margin: 16px 0 8px; font-size: 13px; color: #475569;">
                      Or copy and paste this URL into your browser:<br />
                      <a href="%s" style="color: #0F766E; word-break: break-all;">%s</a>
                    </p>
                    <p style="margin: 16px 0 0; font-size: 12px; color: #64748b;">
                      Expires at: %s
                    </p>
                  </div>
                </div>
                """.formatted(safeCollege, safeUrl, safeUrl, safeUrl, safeExpiry);
    }
}
