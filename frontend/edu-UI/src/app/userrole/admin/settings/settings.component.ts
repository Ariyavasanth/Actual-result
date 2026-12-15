import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Component, OnInit } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { API_BASE } from 'src/app/shared/api.config';
import { PageMetaService } from 'src/app/shared/services/page-meta.service';

@Component({
  selector: 'app-admin-settings',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, MatButtonModule, MatCardModule,
    MatFormFieldModule, MatIconModule, MatInputModule, MatSnackBarModule],
  templateUrl: './settings.component.html',
  styleUrls: ['./settings.component.scss']
})
export class AdminSettingsComponent implements OnInit {
  categories = [
    { key: 'handwriting_readability', label: 'Handwriting Readability', weight: 20 },
    { key: 'crossed_out_answers', label: 'Crossed-Out Answers', weight: 15 },
    { key: 'mcq_option_text_consistency', label: 'MCQ Option & Text Consistency', weight: 20 },
    { key: 'mcq_option_matching', label: 'MCQ Answer Matching', weight: 10 },
    { key: 'answer_page_continuity', label: 'Answer Page Identification & Continuity', weight: 15 },
    { key: 'question_number_identification', label: 'Question Number Identification', weight: 20 },
  ];

  categoryForm = new FormGroup({
    handwriting_readability: new FormControl<number | null>(80, [Validators.required, Validators.min(0), Validators.max(100)]),
    crossed_out_answers: new FormControl<number | null>(80, [Validators.required, Validators.min(0), Validators.max(100)]),
    mcq_option_text_consistency: new FormControl<number | null>(80, [Validators.required, Validators.min(0), Validators.max(100)]),
    mcq_option_matching: new FormControl<number | null>(80, [Validators.required, Validators.min(0), Validators.max(100)]),
    answer_page_continuity: new FormControl<number | null>(80, [Validators.required, Validators.min(0), Validators.max(100)]),
    question_number_identification: new FormControl<number | null>(80, [Validators.required, Validators.min(0), Validators.max(100)]),
  });

  loading = false;
  saving = false;

  constructor(private http: HttpClient, private snack: MatSnackBar, private pageMeta: PageMetaService) {}

  ngOnInit(): void {
    this.pageMeta.setMeta('Settings', 'Configure evaluation and review defaults');
    this.loadThreshold();
  }

  loadThreshold(): void {
    this.loading = true;
    this.http.get<any>(`${API_BASE}/settings/ai-confidence-threshold`).subscribe({
      next: response => {
        const cats = response?.data?.confidence_category_thresholds || {};
        this.categoryForm.patchValue({
          handwriting_readability: Number(cats.handwriting_readability ?? 80),
          crossed_out_answers: Number(cats.crossed_out_answers ?? 80),
          mcq_option_text_consistency: Number(cats.mcq_option_text_consistency ?? 80),
          mcq_option_matching: Number(cats.mcq_option_matching ?? 80),
          answer_page_continuity: Number(cats.answer_page_continuity ?? 80),
          question_number_identification: Number(cats.question_number_identification ?? 80),
        });
        this.loading = false;
      },
      error: error => {
        this.loading = false;
        this.snack.open(error?.error?.statusMessage || 'Unable to load AI confidence thresholds', 'Close', { duration: 4000 });
      }
    });
  }

  resetDefaults(): void {
    this.categoryForm.setValue({
      handwriting_readability: 80,
      crossed_out_answers: 80,
      mcq_option_text_consistency: 80,
      mcq_option_matching: 80,
      answer_page_continuity: 80,
      question_number_identification: 80,
    });
  }

  save(): void {
    this.categoryForm.markAllAsTouched();
    if (this.categoryForm.invalid) return;
    const raw = this.categoryForm.getRawValue();
    const confidence_category_thresholds: Record<string, number> = {
      handwriting_readability: Number(raw.handwriting_readability ?? 80),
      crossed_out_answers: Number(raw.crossed_out_answers ?? 80),
      mcq_option_text_consistency: Number(raw.mcq_option_text_consistency ?? 80),
      mcq_option_matching: Number(raw.mcq_option_matching ?? 80),
      answer_page_continuity: Number(raw.answer_page_continuity ?? 80),
      question_number_identification: Number(raw.question_number_identification ?? 80),
    };

    this.saving = true;
    this.http.put<any>(`${API_BASE}/settings/ai-confidence-threshold`, {
      confidence_category_thresholds
    }).subscribe({
      next: response => {
        const cats = response?.data?.confidence_category_thresholds || confidence_category_thresholds;
        this.categoryForm.patchValue(cats);
        this.saving = false;
        this.snack.open('AI confidence thresholds saved', 'Close', { duration: 3000 });
      },
      error: error => {
        this.saving = false;
        this.snack.open(error?.error?.statusMessage || 'Unable to save AI confidence thresholds', 'Close', { duration: 4000 });
      }
    });
  }
}
