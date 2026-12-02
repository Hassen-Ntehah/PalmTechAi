import { Component, ElementRef, HostListener, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { NgIcon } from '@ng-icons/core';
import { AuthService, UserSession } from '../../services/auth.service';
import { TranslationService } from '../../services/translation.service';
import { TranslatePipe } from '../../pipes/translate.pipe';
import { LangCode } from '../../i18n/translations';

@Component({
  selector: 'app-user-menu',
  standalone: true,
  imports: [CommonModule, RouterLink, NgIcon, TranslatePipe],
  templateUrl: './user-menu.html',
  styleUrl: './user-menu.css'
})
export class UserMenuComponent {
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);
  private readonly elementRef = inject(ElementRef);
  protected readonly i18n = inject(TranslationService);

  isOpen = false;
  showProfileDetails = false;

  get currentUser(): UserSession | null {
    return this.authService.getCurrentUser();
  }

  get userInitial(): string {
    const name = this.currentUser?.fullName?.trim();
    return name ? name.charAt(0).toUpperCase() : 'F';
  }

  toggleDropdown(): void {
    this.isOpen = !this.isOpen;
    if (!this.isOpen) {
      this.showProfileDetails = false;
    }
  }

  toggleProfileDetails(): void {
    this.showProfileDetails = !this.showProfileDetails;
  }

  onLanguageChange(event: Event): void {
    const select = event.target as HTMLSelectElement;
    const lang = select.value as LangCode;
    this.i18n.setLanguage(lang);
  }

  closeDropdown(): void {
    this.isOpen = false;
    this.showProfileDetails = false;
  }

  signOut(): void {
    this.authService.logout();
    this.closeDropdown();
    this.router.navigate(['/signin']);
  }

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent): void {
    if (this.isOpen && !this.elementRef.nativeElement.contains(event.target)) {
      this.closeDropdown();
    }
  }

  @HostListener('document:keydown.escape')
  onEscapeKey(): void {
    if (this.isOpen) {
      this.closeDropdown();
    }
  }
}
