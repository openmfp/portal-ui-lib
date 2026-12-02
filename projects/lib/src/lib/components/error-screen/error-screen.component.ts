import { I18nService, LuigiCoreService } from '../../services';
import {
  ChangeDetectionStrategy,
  Component,
  OnInit,
  inject,
  signal,
} from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';

@Component({
  selector: 'app-error-screen',
  standalone: true,
  templateUrl: './error-screen.component.html',
  styleUrl: './error-screen.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ErrorScreenComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private luigiCoreService = inject(LuigiCoreService);
  private i18nService = inject(I18nService);

  title = signal<string>('');
  subtitle = signal<string>('');
  buttonText = signal<string>('');
  icon = signal<string>('');
  code = signal<string>('');
  message = signal<string>('');
  expandedByDefault = signal<boolean>(false);
  errorDetailsLabel = signal<string>('');

  async ngOnInit(): Promise<void> {
    this.luigiCoreService.ux().hideAppLoadingIndicator();
    const data = this.route.snapshot.data;
    this.icon.set(data['icon'] ?? '');
    this.expandedByDefault.set(data['expandedByDefault'] ?? false);
    this.code.set(this.route.snapshot.queryParams['code'] ?? '');
    this.message.set(this.route.snapshot.queryParams['message'] ?? '');
    const [title, subtitle, buttonText, errorDetailsLabel] = await Promise.all([
      this.i18nService.getTranslationAsync(data['titleKey']),
      this.i18nService.getTranslationAsync(data['subtitleKey']),
      this.i18nService.getTranslationAsync('ERROR_GO_HOME_BUTTON'),
      this.i18nService.getTranslationAsync('ERROR_DETAILS_LABEL'),
    ]);
    this.title.set(title);
    this.subtitle.set(subtitle);
    this.buttonText.set(buttonText);
    this.errorDetailsLabel.set(errorDetailsLabel);
  }

  goHome(): void {
    this.router.navigate(['/']);
  }
}
