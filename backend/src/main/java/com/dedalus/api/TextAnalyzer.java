package com.dedalus.api;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;

import java.text.Normalizer;
import java.util.LinkedHashMap;
import java.util.Locale;
import java.util.Map;

@RestController
@CrossOrigin(origins = "http://localhost:4200")
public class TextAnalyzer {

  private static final Locale DE = Locale.GERMAN;
  private static final char[] VOWELS = {'A','E','I','O','U','Ä','Ö','Ü'};
  private static final char[] CONSONANTS = {'B', 'C', 'D', 'F', 'G', 'H', 'J', 'K', 'L', 'M', 'N', 'P', 'Q', 'R', 'S', 'T', 'V', 'W', 'X', 'Y', 'Z', 'ẞ'};

  //Original Code
  //private static boolean isVowel(char c){ return "AEIOUÄÖÜ".indexOf(c) > 0; }
  //private static boolean isConsonant(char c){ return "BCDFGHJKLMNPQRSTVWXYZẞ".indexOf(c) > 0; }

  //After First Performance Pass - uses pre-filled fixed length bool arrays for maximum performance
  //Array size could be reduced for less overhead, but this is safer
  private static final boolean[] VOWEL_DIRECTORY = new boolean[65536];
  static { 
    for(char c: VOWELS) {
      VOWEL_DIRECTORY[c] = true; 
    }
  }
  private static boolean isVowel(char c){ return VOWEL_DIRECTORY[c]; }

  private static final boolean[] CONSONANT_DIRECTORY = new boolean[65536];
  static { 
    for(char c: CONSONANTS) {
      CONSONANT_DIRECTORY[c] = true; 
    }
  }
  private static boolean isConsonant(char c){ return CONSONANT_DIRECTORY[c]; }

  //This strips all cyrillics from a string (i.e. é -> e)
  private static String stripCyrillics(String s) {
    String n = Normalizer.normalize(s, Normalizer.Form.NFKD);
    return n.replaceAll("\\p{M}+", "")  
      .replace("æ","ae").replace("Æ","AE")
      .replace("œ","oe").replace("Œ","OE")
      .replace("ø","o").replace("Ø","O")
      .replace("ð","d").replace("Ð","D")
      .replace("þ","th").replace("Þ","Th");
  }

  @PostMapping(path = "/api/analyze", consumes = MediaType.APPLICATION_JSON_VALUE)
  public ResponseEntity<Map<String, Object>> analyzeText(@RequestBody Map<String, Object> requestMap) {
    String mode = (String)requestMap.get("mode");
    String sentence = ((String)requestMap.get("sentence")).replace("ß", "ẞ");
    Boolean stripCyrillics = Boolean.parseBoolean(String.valueOf(requestMap.get("stripCyrillics")));

    //Strip cyrillics if needed
    if(stripCyrillics != null && stripCyrillics){
      sentence = stripCyrillics(sentence);
    }
    sentence = sentence.toUpperCase(DE);

    //Check for missing params
    if(mode == null || sentence == null){
      return ResponseEntity.ok(Map.of(
        "status", "badRequest",
        "message", "Missing post parameters!"
      ));      
    }

    if("vowels".equals(mode)){
      //Actually count the vowels and put them into a fixed-length array
      int[] vowelCounterArr = new int[65536];
      for(int i = 0, len = sentence.length(); i < len; i++) { 
        char c = sentence.charAt(i);
        if(isVowel(c)) {
          vowelCounterArr[c]++;
        }
      }

      //Create a map to return the counter for each character (0 included)
      Map<Character, Integer> vowelCounterMap = new LinkedHashMap<Character,Integer>();
      for(char c: VOWELS) {
        vowelCounterMap.put(c, vowelCounterArr[c]);
      }

      return ResponseEntity.ok(Map.of(
        "status", "ok",
        "characters", vowelCounterMap,
        "totalCount", vowelCounterMap.values().stream().mapToInt(Integer::intValue).sum()
      ));
    } else if("consonants".equals(mode)){      
      //Actually count the consonants and put them into a fixed-length array
      int[] consonantCounterArr = new int[65536];
      for(int i = 0, len = sentence.length(); i < len; i++) {       
        char c = sentence.charAt(i);
        if(isConsonant(c)) {
          consonantCounterArr[c]++;
        }
      }    

      //Create a map to return the counter for each character (0 included)
      Map<Character, Integer> consonantCounterMap = new LinkedHashMap<Character,Integer>();
      for(char c: CONSONANTS) {
        consonantCounterMap.put(c, consonantCounterArr[c]);
      }

      return ResponseEntity.ok(Map.of(
        "status", "ok",
        "characters", consonantCounterMap,
        "totalCount", consonantCounterMap.values().stream().mapToInt(Integer::intValue).sum()
      ));
    } else {
      //Mode has to be 'vowels' or 'consonants', otherwise we return an error
      return ResponseEntity.ok(Map.of(
        "status", "badRequest",
        "message", "Invalid mode value passed!"
      ));
    }
  }
}