package exception;

import lombok.Getter;
import lombok.RequiredArgsConstructor;

// exception/ErrorCode.java
@Getter
@RequiredArgsConstructor
public enum ErrorCode {
    VALIDATION_FAILED(400), INVALID_DATE_RANGE(400),
    NOT_FOUND(404),
    BOOKING_OVERLAP(409),
    VEHICLE_NOT_AVAILABLE(422), LICENCE_EXPIRED(422), CUSTOMER_BLOCKED(422),
    SERVICE_UNAVAILABLE(503);

    private final int httpStatus;
}
