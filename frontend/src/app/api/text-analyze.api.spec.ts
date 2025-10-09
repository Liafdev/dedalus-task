import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideZonelessChangeDetection } from '@angular/core';
import { provideHttpClientTesting, HttpTestingController } from '@angular/common/http/testing';
import { TextAnalyzeApi } from './text-analyze.api';
import { AnalyzeRequest, AnalyzeResponse } from './text-analyze.models';
import { firstValueFrom } from 'rxjs';

describe('TextAnalyzeApi (zoneless, HTTP testing)', () => {
  let api: TextAnalyzeApi;
  let httpMock: HttpTestingController;
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      providers: [
        provideZonelessChangeDetection(), 
        provideHttpClient(),
        provideHttpClientTesting(),
        TextAnalyzeApi,
      ],
    });

    api = TestBed.inject(TextAnalyzeApi);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    // Ensure no unexpected requests are left outstanding
    httpMock.verify();
  });
  
  it('Vowels - Default Online', async () => {
    const body: AnalyzeRequest = { sentence: 'Test Textsatz #1.', mode: 'vowels', stripCyrillics: false };
    const mockResponse: AnalyzeResponse = {
      status: 'ok',
      message: '',
      totalCount: 3,
      characters: {
        'A': 1,
        'E': 2
      }
    };

    const pending = firstValueFrom(api.analyzeSentence(body));
    testAnalyze(httpMock, body, mockResponse);
    await expect(pending).resolves.toEqual(mockResponse);
  });
  
  it('Vowels - Default Offline', async () => {
    const body: AnalyzeRequest = { sentence: 'Test Textsatz #1.', mode: 'vowels', stripCyrillics: false };
    const mockResponse: AnalyzeResponse = {
      status: 'ok',
      message: '',
      totalCount: 3,
      characters: {
        'A': 1,
        'E': 2
      }
    };
    
    expect(api.analyzeSentenceOffline(body.mode, body.sentence, body.stripCyrillics)).toEqual(mockResponse);
  });
  
  it('Vowels - Umlaut Online', async () => {
    const body: AnalyzeRequest = { sentence: 'Österreich überlebt viele Änderungen?', mode: 'vowels', stripCyrillics: false };
    const mockResponse: AnalyzeResponse = {
      status: 'ok',
      message: '',
      totalCount: 14,
      characters: {
        'E': 8, 
        'I': 2, 
        'U': 1, 
        'Ä': 1, 
        'Ö': 1, 
        'Ü': 1
      }
    };

    const pending = firstValueFrom(api.analyzeSentence(body));
    testAnalyze(httpMock, body, mockResponse);
    await expect(pending).resolves.toEqual(mockResponse);
  });
  
  it('Vowels - Umlaut Offline', async () => {
    const body: AnalyzeRequest = { sentence: 'Österreich überlebt viele Änderungen?', mode: 'vowels', stripCyrillics: false };
    const mockResponse: AnalyzeResponse = {
      status: 'ok',
      message: '',
      totalCount: 14,
      characters: {
        'E': 8, 
        'I': 2, 
        'U': 1, 
        'Ä': 1, 
        'Ö': 1, 
        'Ü': 1
      }
    }
  });
  
  it('Vowels - Empty Online', async () => {
    const body: AnalyzeRequest = { sentence: '', mode: 'vowels', stripCyrillics: false };
    const mockResponse: AnalyzeResponse = {
      status: 'ok',
      message: '',
      totalCount: 0,
      characters: { }
    };

    const pending = firstValueFrom(api.analyzeSentence(body));
    testAnalyze(httpMock, body, mockResponse);
    await expect(pending).resolves.toEqual(mockResponse);
  });
  
  it('Vowels - Empty Offline', async () => {
    const body: AnalyzeRequest = { sentence: '', mode: 'vowels', stripCyrillics: false };
    const mockResponse: AnalyzeResponse = {
      status: 'ok',
      message: '',
      totalCount: 0,
      characters: { }
    };
    
    expect(api.analyzeSentenceOffline(body.mode, body.sentence, body.stripCyrillics)).toEqual(mockResponse);
  });
  
  it('Vowels - Cyrillics (no stripping) Online', async () => {
    const body: AnalyzeRequest = { sentence: "éèêëçñøðåæœēčŭÞ", mode: 'vowels', stripCyrillics: false };
    const mockResponse: AnalyzeResponse = {
      status: 'ok',
      message: '',
      totalCount: 0,
      characters: { }
    };

    const pending = firstValueFrom(api.analyzeSentence(body));
    testAnalyze(httpMock, body, mockResponse);
    await expect(pending).resolves.toEqual(mockResponse);
  });
  
  it('Vowels - Cyrillics (no stripping) Offline', async () => {
    const body: AnalyzeRequest = { sentence: "éèêëçñøðåæœēčŭÞ", mode: 'vowels', stripCyrillics: false };
    const mockResponse: AnalyzeResponse = {
      status: 'ok',
      message: '',
      totalCount: 0,
      characters: { }
    }
  });
  
  it('Vowels - Cyrillics (with stripping) Online', async () => {
    const body: AnalyzeRequest = { sentence: "éèêëçñøðåæœēčŭÞ", mode: 'vowels', stripCyrillics: true };
    const mockResponse: AnalyzeResponse = {
      status: 'ok',
      message: '',
      totalCount: 12,
      characters: {
        'A': 2,
        'E': 7,
        'O': 2,
        'U': 1
      }
    };

    const pending = firstValueFrom(api.analyzeSentence(body));
    testAnalyze(httpMock, body, mockResponse);
    await expect(pending).resolves.toEqual(mockResponse);
  });
  
  it('Vowels - Cyrillics (with stripping) Offline', async () => {
    const body: AnalyzeRequest = { sentence: "éèêëçñøðåæœēčŭÞ", mode: 'vowels', stripCyrillics: true };
    const mockResponse: AnalyzeResponse = {
      status: 'ok',
      message: '',
      totalCount: 12,
      characters: {
        'A': 2,
        'E': 7,
        'O': 2,
        'U': 1
      }
    }
  });
  
  it('Consonants - Default Online', async () => {
    const body: AnalyzeRequest = { sentence: 'Test Textsatz #1.', mode: 'consonants', stripCyrillics: false };
    const mockResponse: AnalyzeResponse = {
      status: 'ok',
      message: '',
      totalCount: 9,
      characters: {
        'S': 2, 
        'T': 5,
        'X': 1,
        'Z': 1
      }
    };

    const pending = firstValueFrom(api.analyzeSentence(body));
    testAnalyze(httpMock, body, mockResponse);
    await expect(pending).resolves.toEqual(mockResponse);
  });
  
  it('Consonants - Default Offline', async () => {
    const body: AnalyzeRequest = { sentence: 'Test Textsatz #1.', mode: 'consonants', stripCyrillics: false };
    const mockResponse: AnalyzeResponse = {
      status: 'ok',
      message: '',
      totalCount: 9,
      characters: {
        'S': 2, 
        'T': 5,
        'X': 1,
        'Z': 1
      }
    };
    
    expect(api.analyzeSentenceOffline(body.mode, body.sentence, body.stripCyrillics)).toEqual(mockResponse);
  });
  
  it('Consonants - Umlaut Online', async () => {
    const body: AnalyzeRequest = { sentence: 'Österreich überlebt viele Änderungen?', mode: 'consonants', stripCyrillics: false };
    const mockResponse: AnalyzeResponse = {
      status: 'ok',
      message: '',
      totalCount: 12,
      characters: {
        'C': 1,
        'F': 1,
        'G': 1,
        'H': 1,
        'N': 1,
        'R': 2,
        'S': 3,
        'ẞ': 2
      }
    };

    const pending = firstValueFrom(api.analyzeSentence(body));
    testAnalyze(httpMock, body, mockResponse);
    await expect(pending).resolves.toEqual(mockResponse);
  });
  
  it('Consonants - Umlaut Offline', async () => {
    const body: AnalyzeRequest = { sentence: 'Österreich überlebt viele Änderungen?', mode: 'consonants', stripCyrillics: false };
    const mockResponse: AnalyzeResponse = {
      status: 'ok',
      message: '',
      totalCount: 12,
      characters: {
        'C': 1,
        'F': 1,
        'G': 1,
        'H': 1,
        'N': 1,
        'R': 2,
        'S': 3,
        'ẞ': 2
      }
    }
  });
  
  it('Consonants - Empty Online', async () => {
    const body: AnalyzeRequest = { sentence: '', mode: 'consonants', stripCyrillics: false };
    const mockResponse: AnalyzeResponse = {
      status: 'ok',
      message: '',
      totalCount: 0,
      characters: { }
    };

    const pending = firstValueFrom(api.analyzeSentence(body));
    testAnalyze(httpMock, body, mockResponse);
    await expect(pending).resolves.toEqual(mockResponse);
  });
  
  it('Consonants - Empty Offline', async () => {
    const body: AnalyzeRequest = { sentence: '', mode: 'consonants', stripCyrillics: false };
    const mockResponse: AnalyzeResponse = {
      status: 'ok',
      message: '',
      totalCount: 0,
      characters: { }
    };
    
    expect(api.analyzeSentenceOffline(body.mode, body.sentence, body.stripCyrillics)).toEqual(mockResponse);
  });
  
  it('Consonants - Cyrillics (no stripping) Online', async () => {
    const body: AnalyzeRequest = { sentence: "éèêëçñøðåæœēčŭÞ", mode: 'consonants', stripCyrillics: false };
    const mockResponse: AnalyzeResponse = {
      status: 'ok',
      message: '',
      totalCount: 0,
      characters: { }
    };

    const pending = firstValueFrom(api.analyzeSentence(body));
    testAnalyze(httpMock, body, mockResponse);
    await expect(pending).resolves.toEqual(mockResponse);
  });
  
  it('Consonants - Cyrillics (no stripping) Offline', async () => {
    const body: AnalyzeRequest = { sentence: "éèêëçñøðåæœēčŭÞ", mode: 'consonants', stripCyrillics: false };
    const mockResponse: AnalyzeResponse = {
      status: 'ok',
      message: '',
      totalCount: 0,
      characters: { }
    }
  });
  
  it('Consonants - Cyrillics (with stripping) Online', async () => {
    const body: AnalyzeRequest = { sentence: "éèêëçñøðåæœēčŭÞ", mode: 'consonants', stripCyrillics: true };
    const mockResponse: AnalyzeResponse = {
      status: 'ok',
      message: '',
      totalCount: 6,
      characters: {
        'C': 2,
        'D': 1,
        'T': 1,
        'H': 1,
        'N': 1
      }
    };

    const pending = firstValueFrom(api.analyzeSentence(body));
    testAnalyze(httpMock, body, mockResponse);
    await expect(pending).resolves.toEqual(mockResponse);
  });
  
  it('Consonants - Cyrillics (with stripping) Offline', async () => {
    const body: AnalyzeRequest = { sentence: "éèêëçñøðåæœēčŭÞ", mode: 'consonants', stripCyrillics: true };
    const mockResponse: AnalyzeResponse = {
      status: 'ok',
      message: '',
      totalCount: 6,
      characters: {
        'C': 2,
        'D': 1,
        'T': 1,
        'H': 1,
        'N': 1
      }
    }
  });
});

import type { TestRequest } from '@angular/common/http/testing';

function testAnalyze<TReq, TRes>(
  httpMock: HttpTestingController,
  expectedBody: AnalyzeRequest,
  response: AnalyzeResponse
): TestRequest {
  const req = httpMock.expectOne(r => r.method === 'POST' && r.url.endsWith("api/analyze"));
  expect(req.request.headers.get('Content-Type')).toBe('application/json');
  expect(req.request.body).toEqual(expectedBody);
  req.flush(response);
  return req;
}