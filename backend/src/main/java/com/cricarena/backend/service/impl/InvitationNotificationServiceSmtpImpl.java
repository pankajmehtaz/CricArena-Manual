package com.cricarena.backend.service.impl;

import com.cricarena.backend.service.InvitationNotificationService;
import jakarta.mail.MessagingException;
import jakarta.mail.internet.MimeMessage;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Primary;
import org.springframework.mail.MailException;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;
import org.springframework.web.util.HtmlUtils;

import java.nio.charset.StandardCharsets;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;

/**
 * Dispatches college admin invitations over SMTP when credentials are configured,
 * otherwise delegates to {@link InvitationNotificationServiceDevImpl}.
 */
@Service
@Primary
public class InvitationNotificationServiceSmtpImpl implements InvitationNotificationService {

    private static final Logger log = LoggerFactory.getLogger(InvitationNotificationServiceSmtpImpl.class);
    private static final DateTimeFormatter EXPIRY_FORMATTER = DateTimeFormatter.ofPattern("dd MMM yyyy, hh:mm a");

    private final ObjectProvider<JavaMailSender> mailSenderProvider;
    private final InvitationNotificationServiceDevImpl devFallbackService;
    private final String mailUsername;
    private final String mailPassword;
    private final String fromAddress;

    public InvitationNotificationServiceSmtpImpl(
            ObjectProvider<JavaMailSender> mailSenderProvider,
            InvitationNotificationServiceDevImpl devFallbackService,
            @Value("${spring.mail.username:}") String mailUsername,
            @Value("${spring.mail.password:}") String mailPassword,
            @Value("${app.mail.from:}") String fromAddress) {
        this.mailSenderProvider = mailSenderProvider;
        this.devFallbackService = devFallbackService;
        this.mailUsername = mailUsername;
        this.mailPassword = mailPassword;
        this.fromAddress = fromAddress;
    }

    @Override
    public void sendInvitationEmail(String recipientEmail, String collegeName, String invitationUrl, LocalDateTime expiresAt) {
        JavaMailSender mailSender = mailSenderProvider.getIfAvailable();
        if (mailSender == null || !StringUtils.hasText(mailUsername) || !StringUtils.hasText(mailPassword)) {
            devFallbackService.sendInvitationEmail(recipientEmail, collegeName, invitationUrl, expiresAt);
            return;
        }

        String sender = StringUtils.hasText(fromAddress) ? fromAddress.trim() : mailUsername.trim();
        String formattedExpiry = expiresAt != null ? expiresAt.format(EXPIRY_FORMATTER) : "24 hours";

        try {
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, StandardCharsets.UTF_8.name());
            helper.setFrom(sender);
            helper.setTo(recipientEmail);
            helper.setSubject("CricArena College Admin Invitation — " + collegeName);
            helper.setText(
                    buildPlainTextBody(collegeName, invitationUrl, formattedExpiry),
                    buildHtmlBody(collegeName, invitationUrl, formattedExpiry)
            );
            mailSender.send(message);
            log.info("Invitation email sent via SMTP to {} for college {}", recipientEmail, collegeName);
        } catch (MailException | MessagingException ex) {
            // Keep invitation creation non-blocking so Platform Admin still gets the generated URL on error
            log.error("Failed to send SMTP invitation email to {} for college {}: {}",
                    recipientEmail, collegeName, ex.getMessage(), ex);
            devFallbackService.sendInvitationEmail(recipientEmail, collegeName, invitationUrl, expiresAt);
        }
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
