package com.cricarena.backend.service;

import com.cricarena.backend.service.impl.InvitationNotificationServiceDevImpl;
import com.cricarena.backend.service.impl.InvitationNotificationServiceSmtpImpl;
import jakarta.mail.Session;
import jakarta.mail.internet.MimeMessage;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.mail.MailSendException;
import org.springframework.mail.javamail.JavaMailSender;

import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.LocalDateTime;
import java.util.Properties;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatCode;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.doThrow;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class InvitationNotificationServiceSmtpImplTest {

    @Mock
    private JavaMailSender mailSender;

    @Mock
    private InvitationNotificationServiceDevImpl devFallbackService;

    private ObjectProvider<JavaMailSender> providerOf(JavaMailSender sender) {
        @SuppressWarnings("unchecked")
        ObjectProvider<JavaMailSender> provider = mock(ObjectProvider.class);
        when(provider.getIfAvailable()).thenReturn(sender);
        return provider;
    }

    @Test
    void sendsMimeMessageWhenSmtpCredentialsConfigured() {
        MimeMessage mimeMessage = new MimeMessage(Session.getInstance(new Properties()));
        when(mailSender.createMimeMessage()).thenReturn(mimeMessage);

        InvitationNotificationServiceSmtpImpl service = new InvitationNotificationServiceSmtpImpl(
                providerOf(mailSender),
                devFallbackService,
                "cricarena@gmail.com",
                "app-password-secret",
                "CricArena <cricarena@gmail.com>"
        );

        LocalDateTime expiresAt = LocalDateTime.of(2026, 12, 23, 18, 0);
        service.sendInvitationEmail(
                "admin@ymca.edu",
                "YMCA University",
                "https://cricarena.vercel.app/accept-invitation?token=abc-123",
                expiresAt
        );

        verify(mailSender).send(mimeMessage);
        verify(devFallbackService, never()).sendInvitationEmail(any(), any(), any(), any());
    }

    @Test
    void fallsBackToDevLoggerWhenCredentialsMissing() {
        InvitationNotificationServiceSmtpImpl service = new InvitationNotificationServiceSmtpImpl(
                providerOf(mailSender),
                devFallbackService,
                "",
                "",
                ""
        );

        LocalDateTime expiresAt = LocalDateTime.of(2026, 12, 23, 18, 0);
        service.sendInvitationEmail(
                "admin@ymca.edu",
                "YMCA University",
                "http://localhost:5173/accept-invitation?token=abc-123",
                expiresAt
        );

        verify(mailSender, never()).send(any(MimeMessage.class));
        verify(devFallbackService).sendInvitationEmail(
                "admin@ymca.edu",
                "YMCA University",
                "http://localhost:5173/accept-invitation?token=abc-123",
                expiresAt
        );
    }

    @Test
    void fallsBackSafelyWhenSmtpSendFails() {
        MimeMessage mimeMessage = new MimeMessage(Session.getInstance(new Properties()));
        when(mailSender.createMimeMessage()).thenReturn(mimeMessage);
        doThrow(new MailSendException("SMTP unavailable")).when(mailSender).send(mimeMessage);

        InvitationNotificationServiceSmtpImpl service = new InvitationNotificationServiceSmtpImpl(
                providerOf(mailSender),
                devFallbackService,
                "cricarena@gmail.com",
                "app-password-secret",
                ""
        );

        LocalDateTime expiresAt = LocalDateTime.of(2026, 12, 23, 18, 0);
        assertThatCode(() -> service.sendInvitationEmail(
                "admin@ymca.edu",
                "YMCA University",
                "https://cricarena.vercel.app/accept-invitation?token=abc-123",
                expiresAt
        )).doesNotThrowAnyException();

        verify(devFallbackService).sendInvitationEmail(
                "admin@ymca.edu",
                "YMCA University",
                "https://cricarena.vercel.app/accept-invitation?token=abc-123",
                expiresAt
        );
    }

    @Test
    @SuppressWarnings("unchecked")
    void sendsViaBrevoHttpsApiWhenApiKeyConfigured() throws Exception {
        HttpClient httpClient = mock(HttpClient.class);
        HttpResponse<String> response = mock(HttpResponse.class);
        when(response.statusCode()).thenReturn(201);
        when(httpClient.send(any(HttpRequest.class), any(HttpResponse.BodyHandler.class))).thenReturn(response);

        @SuppressWarnings("unchecked")
        ObjectProvider<JavaMailSender> emptyProvider = mock(ObjectProvider.class);

        InvitationNotificationServiceSmtpImpl service = new InvitationNotificationServiceSmtpImpl(
                emptyProvider,
                devFallbackService,
                "mehtapanku350@gmail.com",
                "",
                "CricArena <mehtapanku350@gmail.com>",
                "xkeysib-test-secret",
                "https://api.brevo.com/v3/smtp/email",
                httpClient
        );

        LocalDateTime expiresAt = LocalDateTime.of(2026, 12, 24, 18, 0);
        service.sendInvitationEmail(
                "admin@ymca.edu",
                "YMCA University",
                "https://cricarena-alpha.vercel.app/accept-invitation?token=abc-123",
                expiresAt
        );

        var captor = org.mockito.ArgumentCaptor.forClass(HttpRequest.class);
        verify(httpClient).send(captor.capture(), any());
        assertThat(captor.getValue().uri().toString()).isEqualTo("https://api.brevo.com/v3/smtp/email");
        assertThat(captor.getValue().headers().firstValue("api-key")).contains("xkeysib-test-secret");
        verify(mailSender, never()).send(any(MimeMessage.class));
        verify(devFallbackService, never()).sendInvitationEmail(any(), any(), any(), any());
    }

    @Test
    @SuppressWarnings("unchecked")
    void fallsBackToDevLoggerWhenBrevoReturnsErrorStatus() throws Exception {
        HttpClient httpClient = mock(HttpClient.class);
        HttpResponse<String> response = mock(HttpResponse.class);
        when(response.statusCode()).thenReturn(401);
        when(response.body()).thenReturn("{\"message\":\"Invalid API key\"}");
        when(httpClient.send(any(HttpRequest.class), any(HttpResponse.BodyHandler.class))).thenReturn(response);

        @SuppressWarnings("unchecked")
        ObjectProvider<JavaMailSender> emptyProvider = mock(ObjectProvider.class);

        InvitationNotificationServiceSmtpImpl service = new InvitationNotificationServiceSmtpImpl(
                emptyProvider,
                devFallbackService,
                "mehtapanku350@gmail.com",
                "",
                "mehtapanku350@gmail.com",
                "bad-key",
                "https://api.brevo.com/v3/smtp/email",
                httpClient
        );

        LocalDateTime expiresAt = LocalDateTime.of(2026, 12, 24, 18, 0);
        assertThatCode(() -> service.sendInvitationEmail(
                "admin@ymca.edu",
                "YMCA University",
                "https://cricarena-alpha.vercel.app/accept-invitation?token=abc-123",
                expiresAt
        )).doesNotThrowAnyException();

        verify(devFallbackService).sendInvitationEmail(
                "admin@ymca.edu",
                "YMCA University",
                "https://cricarena-alpha.vercel.app/accept-invitation?token=abc-123",
                expiresAt
        );
    }
}
