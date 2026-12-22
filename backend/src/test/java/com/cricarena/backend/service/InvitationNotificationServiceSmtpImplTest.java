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

import java.time.LocalDateTime;
import java.util.Properties;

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
                "https://cricarena.vercel.app/invite/accept?token=abc-123",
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
                "http://localhost:5173/invite/accept?token=abc-123",
                expiresAt
        );

        verify(mailSender, never()).send(any(MimeMessage.class));
        verify(devFallbackService).sendInvitationEmail(
                "admin@ymca.edu",
                "YMCA University",
                "http://localhost:5173/invite/accept?token=abc-123",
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
                "https://cricarena.vercel.app/invite/accept?token=abc-123",
                expiresAt
        )).doesNotThrowAnyException();

        verify(devFallbackService).sendInvitationEmail(
                "admin@ymca.edu",
                "YMCA University",
                "https://cricarena.vercel.app/invite/accept?token=abc-123",
                expiresAt
        );
    }
}
