import org.example.Calc;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.assertEquals;

public class CalcTest {
    @Test
    public void sumtest(){
        Calc calc = new Calc();
        int result = calc.sum(2, 3);
        assertEquals(5, result);
    }

}