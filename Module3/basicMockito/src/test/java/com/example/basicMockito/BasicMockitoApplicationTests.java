package com.example.basicMockito;

import com.example.basicMockito.entity.Student;
import com.example.basicMockito.repository.StudentRepository;
import com.example.basicMockito.service.StudentService;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertSame;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class BasicMockitoApplicationTests {

	@Mock
	private StudentRepository studentRepository;

	@InjectMocks
	private StudentService studentService;

	@Test
	void saveDelegatesToRepository() {
		Student student = new Student(101L, "Vivek", 25, "vivek@example.com");
		when(studentRepository.save(student)).thenReturn(student);

		Student savedStudent = studentService.save(student);

		assertSame(student, savedStudent);
		verify(studentRepository).save(student);
	}

	@Test
	void existsByEmailReturnsRepositoryResult() {
		Student student = new Student(101L, "Vivek", 25, "vivek@example.com");
		when(studentRepository.existsByEmail("vivek@example.com")).thenReturn(Optional.of(student));

		Optional<Student> result = studentService.existsByEmail("vivek@example.com");

		assertTrue(result.isPresent());
		assertSame(student, result.get());
		verify(studentRepository).existsByEmail("vivek@example.com");
	}

	@Test
	void deleteByIdReturnsRepositoryResult() {
		when(studentRepository.deleteById(101L)).thenReturn(true);

		boolean deleted = studentService.deleteById(101L);

		assertTrue(deleted);
		verify(studentRepository).deleteById(101L);
	}
}