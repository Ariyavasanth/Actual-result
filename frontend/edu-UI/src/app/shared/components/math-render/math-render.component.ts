import { Component, Input, OnChanges, OnInit, SimpleChanges } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SafeHtml } from '@angular/platform-browser';
import { MathService } from '../../services/math.service';

@Component({
  selector: 'app-math-render',
  standalone: true,
  imports: [CommonModule],
  template: `<span class="math-rendered-content" [innerHTML]="safeContent"></span>`,
  styles: [
    `
      :host {
        display: inline;
      }
      .math-rendered-content {
        display: inline;
        word-break: break-word;
      }
      :host ::ng-deep .katex-display {
        margin: 0.4rem 0;
        overflow-x: auto;
        overflow-y: hidden;
        padding: 0.2rem 0;
      }
      :host ::ng-deep .katex {
        font-size: 1.05em;
        text-rendering: auto;
      }
      :host ::ng-deep .katex-error {
        color: #ef4444;
      }
      :host ::ng-deep .paper-code-block {
        display: block;
        margin: 6px 0;
        padding: 8px 11px;
        background: #f8fafc;
        border: 1px solid #cbd5e1;
        border-left: 3px solid #6366f1;
        border-radius: 6px;
        font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
        font-size: 12px;
        line-height: 1.45;
        color: #0f172a;
        white-space: pre-wrap;
        word-break: break-word;
      }
      :host ::ng-deep .paper-inline-code {
        font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
        font-size: 0.9em;
        background: #f1f5f9;
        border: 1px solid #e2e8f0;
        border-radius: 4px;
        padding: 1px 4px;
        color: #0f172a;
      }
    `,
  ],
})
export class MathRenderComponent implements OnInit, OnChanges {
  @Input() text: any = '';
  @Input() subject: string = '';

  safeContent: SafeHtml = '';

  constructor(private mathService: MathService) {}

  ngOnInit(): void {
    this.updateContent();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['text'] || changes['subject']) {
      this.updateContent();
    }
  }

  private updateContent(): void {
    this.safeContent = this.mathService.renderSafe(this.text, this.subject);
  }
}
