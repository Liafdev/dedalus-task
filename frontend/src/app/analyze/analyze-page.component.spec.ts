import { TestBed } from '@angular/core/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting, HttpTestingController } from '@angular/common/http/testing';
import { AnalyzePageComponent } from './analyze-page.component';

describe('AnalyzePageComponent (zoneless, HTTP testing)', () => {
  let httpMock: HttpTestingController;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AnalyzePageComponent],
      providers: [
        provideZonelessChangeDetection(),
        provideHttpClient(),
        provideHttpClientTesting()
      ],
    }).compileComponents();

    httpMock = TestBed.inject(HttpTestingController);
  });

  it('renders title', () => {
    const fixture = TestBed.createComponent(AnalyzePageComponent);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('h1.h4')!.textContent)
      .toContain('Sentence Analyzer');
  });
});
