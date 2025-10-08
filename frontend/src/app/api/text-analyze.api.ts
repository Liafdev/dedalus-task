import { inject, Injectable } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Observable, map, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { environment } from '../../environments/environment';
import { AnalyzeRequest, AnalyzeResponse, ApiError } from './text-analyze.models';

@Injectable({ providedIn: 'root' })
export class TextAnalyzeApi {
  private readonly http = inject(HttpClient);
  private readonly base = environment.apiBaseUrl;

  private readonly COMBINING_MARKS = /\p{M}+/gu;
  private readonly EXTRA_MAP: Readonly<Record<string, string>> = {
    'æ': 'ae', 'Æ': 'AE',
    'œ': 'oe', 'Œ': 'OE',
    'ø': 'o',  'Ø': 'O',
    'ð': 'd',  'Ð': 'D',
    'þ': 'th', 'Þ': 'Th'
  };

  private readonly VOWELS : Set<string> = new Set(['A','E','I','O','U','Ä','Ö','Ü']);
  private readonly CONSONANTS : Set<string> = new Set(['B', 'C', 'D', 'F', 'G', 'H', 'J', 'K', 'L', 'M', 'N', 'P', 'Q', 'R', 'S', 'T', 'V', 'W', 'X', 'Y', 'Z', 'ẞ']);

  analyzeSentence(body: AnalyzeRequest): Observable<AnalyzeResponse> {
    // Construct URL safely
    const url = new URL('/api/analyze', this.base).toString();
    return this.http.post<AnalyzeResponse>(url, body, {
      headers: { 'Content-Type': 'application/json' }
    }).pipe(
      map((res: any) => res),
      catchError((err: HttpErrorResponse) => {
        const apiErr: ApiError = {
          status: err.status ?? 0,
          message: (err.error?.message as string) || err.message || 'Request failed',
          details: err.error ?? err
        };
        return throwError(() => apiErr);
      })
    );
  }

  analyzeSentenceOffline(mode: string, sentence: string, stripCyrillics: boolean){
    sentence = sentence.replaceAll("ß", "ẞ");
    if(stripCyrillics){
      sentence = this.stripCyrillics(sentence);
    }
    sentence = sentence.toUpperCase();

    if(mode === "vowels"){
      const vowelCounterArr : Record<string, number> = {};
      let total = 0;
      
      for(let i = 0, len = sentence.length; i < len; i++) { 
        let c = sentence.charAt(i);
        if(this.VOWELS.has(c)) {
          if(vowelCounterArr[c]) {
            vowelCounterArr[c]++;
          }
          else {
            vowelCounterArr[c] = 1;
          }
          total++;
        } 
      }

      let mockResult : AnalyzeResponse = {
        status: "ok",
        message: "",
        characters: vowelCounterArr,
        totalCount: total
      };

      return mockResult;
    } else if(mode === "consonants"){
      const consonantCounterArr : Record<string, number> = {};
      let total = 0;
      
      for(let i = 0, len = sentence.length; i < len; i++) { 
        let c = sentence.charAt(i);
        if(this.CONSONANTS.has(c)) {
          if(consonantCounterArr[c]) {
            consonantCounterArr[c]++;
          }
          else {
            consonantCounterArr[c] = 1;
          }
          total++;
        } 
      }

      let mockResult : AnalyzeResponse = {
        status: "ok",
        message: "",
        characters: consonantCounterArr,
        totalCount: total
      };

      return mockResult;
    }
    let mockResult : AnalyzeResponse = {
      status: "badRequest",
      message: "Invalid mode.",
      characters: {},
      totalCount: 0
    };
    return mockResult
  }

  stripCyrillics(input: string): string {
    const decomposed = input.normalize('NFKD');
    const withoutMarks = decomposed.replace(this.COMBINING_MARKS, '');
    return withoutMarks.replace(/[æÆœŒøØðÐþÞ]/g, ch => this.EXTRA_MAP[ch] ?? ch);
  }
}
