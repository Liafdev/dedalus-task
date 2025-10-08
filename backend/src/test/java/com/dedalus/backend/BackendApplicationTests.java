package com.dedalus.backend;

import java.text.Normalizer;
import java.util.Map;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.web.client.TestRestTemplate;
import org.springframework.boot.test.web.server.LocalServerPort;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;

import static org.assertj.core.api.Assertions.assertThat;

@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT)
class BackendApplicationTests {

  @LocalServerPort int port;
  
  @Autowired
  TestRestTemplate rest = new TestRestTemplate();

  final char[] VOWELS = {'A','E','I','O','U','Ä','Ö','Ü'};
  final char[] CONSONANTS = {'B', 'C', 'D', 'F', 'G', 'H', 'J', 'K', 'L', 'M', 'N', 'P', 'Q', 'R', 'S', 'T', 'V', 'W', 'X', 'Y', 'Z', 'ẞ'};

	@Test
	void countVowels() {
    //Default Test
    String requestBody = testAnalyze("vowels", "Test Textsatz #1.");
    assertThat(requestBody).contains("\"status\":\"ok\"");
    checkCharacters(requestBody, VOWELS, Map.of(
      'A', 1, 
      'E', 2
    ));

    //Umlaut Test
    requestBody = testAnalyze("vowels", "Österreich überlebt viele Änderungen?");
    assertThat(requestBody).contains("\"status\":\"ok\"");
    checkCharacters(requestBody, VOWELS, Map.of(
      'E', 8, 
      'I', 2, 
      'U', 1, 
      'Ä', 1, 
      'Ö', 1, 
      'Ü', 1
    ));

    //Empty Test
    requestBody = testAnalyze("vowels", "");
    assertThat(requestBody).contains("\"status\":\"ok\"");
    checkCharacters(requestBody, VOWELS, Map.of());

    //Cyrillic Test without stripping
    requestBody = testAnalyze("vowels", "éèêëçñøðåæœēčŭÞ");
    assertThat(requestBody).contains("\"status\":\"ok\"");
    checkCharacters(requestBody, VOWELS, Map.of(
      
    ));

    //Cyrillic Test with stripping
    requestBody = testAnalyze("vowels", "éèêëçñøðåæœēčŭÞ", true);
    assertThat(requestBody).contains("\"status\":\"ok\"");
    checkCharacters(requestBody, VOWELS, Map.of(
      'A', 2,
      'E', 7,
      'O', 2,
      'U', 1
    ));
    
    //Invalid Mode
    requestBody = testAnalyze("nix", "Falscher Modus");
    assertThat(requestBody).contains("\"status\":\"badRequest\"");
    assertThat(requestBody).contains("\"message\":\"Invalid mode value passed!\"");
	}

  @Test
	void countConsonants() {
    //Default Test
    String requestBody = testAnalyze("consonants", "Test Textsatz #1.");
    assertThat(requestBody).contains("\"status\":\"ok\"");
    checkCharacters(requestBody, CONSONANTS, Map.of(
      'S', 2, 
      'T', 5,
      'X', 1,
      'Z', 1
    ));

    //Sharp S and the new big sharp S test.
    requestBody = testAnalyze("consonants", "Ein großes scharfes ẞ");
    assertThat(requestBody).contains("\"status\":\"ok\"");
    checkCharacters(requestBody, CONSONANTS, Map.of(
      'C', 1,
      'F', 1,
      'G', 1,
      'H', 1,
      'N', 1,
      'R', 2,
      'S', 3,
      'ẞ', 2
    ));

    //Empty Test
    requestBody = testAnalyze("consonants", "");
    assertThat(requestBody).contains("\"status\":\"ok\"");
    checkCharacters(requestBody, CONSONANTS, Map.of());

    //Cyrillic Test without stripping
    requestBody = testAnalyze("consonants", "éèêëçñøðåæœēčŭÞ");
    assertThat(requestBody).contains("\"status\":\"ok\"");
    checkCharacters(requestBody, CONSONANTS, Map.of());

    //Cyrillic Test with stripping
    requestBody = testAnalyze("consonants", "éèêëçñøðåæœēčŭÞ", true);
    assertThat(requestBody).contains("\"status\":\"ok\"");
    checkCharacters(requestBody, CONSONANTS, Map.of(
      'C', 2,
      'D', 1,
      'T', 1,
      'H', 1,
      'N', 1
    ));
	}

  //Asserts all characters passed, automatically puts 0 for each character not supplied in the counter map
  void checkCharacters(String requestBody, char[] characters, Map<Character, Integer> counterMap){
    for(char c : characters){
      assertThat(requestBody).contains("\"" + c + "\":" + (counterMap.containsKey(c) ? counterMap.get(c) : 0));
    }
  }

  //Request Test that returns the body as a String, also tests for the correct HTTP Status Code
  String testAnalyze(String mode, String sentence, Boolean stripCyrillics) {
    String analyzeUrl = "http://localhost:" + port + "/api/analyze";

		HttpHeaders headers = new HttpHeaders();
    headers.setContentType(MediaType.APPLICATION_JSON);
    var req = new HttpEntity<>("{ \"mode\":\"" + mode + "\", \"sentence\":\"" + sentence + "\", \"stripCyrillics\":\"" + stripCyrillics + "\"}", headers);

    ResponseEntity<String> resp = rest.postForEntity(analyzeUrl, req, String.class);
    assertThat(resp.getStatusCode()).isEqualTo(HttpStatus.OK);
    
    System.out.println(resp.getBody());   

    return resp.getBody();
  }

  //Default Implementation (not using cyrillics)
  String testAnalyze(String mode, String sentence) {
    return testAnalyze(mode, sentence, false);
  }
}
