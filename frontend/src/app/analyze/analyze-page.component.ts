import { ChangeDetectionStrategy, Component, computed, signal, inject, DestroyRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { TextAnalyzeApi } from '../api/text-analyze.api';
import { AnalyzeRequest, AnalyzeResponse, ApiError } from '../api/text-analyze.models';

type AnalyzeType = 'Online' | 'Offline';
type Mode = 'vowels' | 'consonants';
type CyrillicsType = 'exclude' | 'include';

@Component({
  selector: 'app-analyze-page',
  // Note: standalone is default (do not set it explicitly)
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './analyze-page.component.html',
  styleUrls: ['./analyze-page.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'd-block',
  },
})
export class AnalyzePageComponent {
  private readonly fb : FormBuilder = inject(FormBuilder);
  private readonly api : TextAnalyzeApi = inject(TextAnalyzeApi);
  private readonly destroyRef : DestroyRef = inject(DestroyRef);

  //Signals
  analyzeType = signal<AnalyzeType>('Online');
  submitted = signal(false);
  loading = signal(false);
  error = signal<string | null>(null);
  result = signal<AnalyzeResponse | null>(null);
  currentAction = signal<Mode | null>(null);
  cyrillics = signal<CyrillicsType>('exclude');

  //Computed properties to check which button to show the loading animation on
  isLoadingVowels = computed(() => this.loading() && this.currentAction() === 'vowels');
  isLoadingConsonants = computed(() => this.loading() && this.currentAction() === 'consonants');

  //Form stuff for validation
  form = this.fb.group({
    sentence: this.fb.control<string>('', { nonNullable: true, validators: [Validators.required] }),
  });

  get sentenceCtrl() {
    return this.form.controls.sentence;
  }
  
  //Computed property to prefilter the result to only include characters that occur at least once
  positiveCharEntries = computed(() => {
    const r = this.result();
    if (!r || r.status !== 'ok' || !r.characters) return [];
    return Object.entries(r.characters)
      .filter(([, v]) => Number(v) > 0)
      .map(([key, value]) => ({ key, value: Number(value) }));
  });

  // Derived state for button enable/disable, etc.
  canAnalyze = computed(() => this.form.valid);

  //Toggles between online and offline analyze behaviour
  toggleAnalyzeType(checked: boolean): void {
    this.analyzeType.set(checked ? 'Online' : 'Offline');
  }
  
  //Toggles stripping Cyrillics
  //include -> Strips Cyrillics before analyzing, so they get included as vowels and consonants
  //exclude -> Doesn't strip Cyrillics, so they won't count
  toggleCyrillics(checked: boolean): void {
    this.cyrillics.set(checked ? 'include' : 'exclude');
  }

  //Either analyzes the given sentence to count all vowels or consonants, depending on the mode ('vowels' | 'consonants')
  onAnalyze(mode: Mode): void {
    this.submitted.set(true);
    this.currentAction.set(mode);

    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const sentence = this.sentenceCtrl.value.trim();
    const type = this.analyzeType();

    if(type === 'Online') {
      const req: AnalyzeRequest = {
        sentence: this.sentenceCtrl.value.trim(),
        mode,
        stripCyrillics: this.cyrillics() === 'include'
      };

      this.loading.set(true);
      this.api.analyzeSentence(req)
        .pipe(takeUntilDestroyed(this.destroyRef))
        .subscribe({
          next: (res: any) => this.result.set(res),
          error: (e: ApiError) => this.error.set(`${e.status || 0}: ${e.message}`),
          complete: () => this.loading.set(false)
        });
    } else {
      this.result.set(this.api.analyzeSentenceOffline(mode, this.sentenceCtrl.value.trim(), this.cyrillics() === 'include'));
    }
  }

  /*onInputChanged(): void {
    // Clear validation color as the user types after submit
    if (this.submitted()) {
      // re-evaluate validity visuals; no mutation, just a small UX reset if needed
    }
  }*/
}