package com.company.vrms.solidprinciples.dip;

import org.junit.jupiter.api.Test;

import java.util.ArrayList;
import java.util.List;

import static org.junit.jupiter.api.Assertions.assertEquals;

class AlertServiceTest {
    @Test
    void sendsAlertThroughInjectedNotifier() {
        FakeNotifier notifier = new FakeNotifier();
        AlertService service = new AlertService(notifier);

        service.alert("System ready");

        assertEquals(List.of("System ready"), notifier.messages);
    }

    private static class FakeNotifier implements Notifier {
        private final List<String> messages = new ArrayList<>();

        @Override
        public void send(String message) {
            messages.add(message);
        }
    }
}
