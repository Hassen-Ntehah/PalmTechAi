import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { NgIcon } from '@ng-icons/core';
import { AuthService } from '../../services/auth.service';
import { UserMenuComponent } from '../../components/user-menu/user-menu';
import { TranslationService } from '../../services/translation.service';
import { TranslatePipe } from '../../pipes/translate.pipe';

interface DateTreeFact {
  icon: string;
  titleKey: string;
  metricKey: string;
  descKey: string;
}

interface DateVariety {
  name: string;
  originKey: string;
  profileKey: string;
  yieldKey: string;
  tagKey: string;
}

interface SeasonalStage {
  seasonKey: string;
  monthsKey: string;
  icon: string;
  titleKey: string;
  taskKeys: string[];
}

interface PalmSpecialist {
  nameKey: string;
  titleKey: string;
  regionKey: string;
  expKey: string;
  image: string;
  tagKey: string;
  bioKey: string;
  tipKey: string;
}

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, RouterLink, NgIcon, UserMenuComponent, TranslatePipe],
  templateUrl: './home.html',
  styleUrl: './home.css'
})
export class HomeComponent {
  protected readonly authService = inject(AuthService);
  protected readonly i18n = inject(TranslationService);
  currentUser = this.authService.getCurrentUser();

  readonly treeFacts: DateTreeFact[] = [
    { icon: 'lucideClock', metricKey: 'home.fact1Metric', titleKey: 'home.fact1Title', descKey: 'home.fact1Desc' },
    { icon: 'lucideSun', metricKey: 'home.fact2Metric', titleKey: 'home.fact2Title', descKey: 'home.fact2Desc' },
    { icon: 'lucideDroplets', metricKey: 'home.fact3Metric', titleKey: 'home.fact3Title', descKey: 'home.fact3Desc' },
    { icon: 'lucideSprout', metricKey: 'home.fact4Metric', titleKey: 'home.fact4Title', descKey: 'home.fact4Desc' }
  ];

  readonly dateVarieties: DateVariety[] = [
    { name: 'Deglet Noor', originKey: 'home.var1Origin', profileKey: 'home.var1Profile', yieldKey: 'home.var1Yield', tagKey: 'home.var1Tag' },
    { name: 'Medjool', originKey: 'home.var2Origin', profileKey: 'home.var2Profile', yieldKey: 'home.var2Yield', tagKey: 'home.var2Tag' },
    { name: 'Barhi', originKey: 'home.var3Origin', profileKey: 'home.var3Profile', yieldKey: 'home.var3Yield', tagKey: 'home.var3Tag' },
    { name: 'Khalas', originKey: 'home.var4Origin', profileKey: 'home.var4Profile', yieldKey: 'home.var4Yield', tagKey: 'home.var4Tag' }
  ];

  readonly seasonalCare: SeasonalStage[] = [
    {
      seasonKey: 'home.spring',
      monthsKey: 'home.springMonths',
      icon: 'lucideSprout',
      titleKey: 'home.springTitle',
      taskKeys: ['home.springT1', 'home.springT2', 'home.springT3']
    },
    {
      seasonKey: 'home.summer',
      monthsKey: 'home.summerMonths',
      icon: 'lucideSun',
      titleKey: 'home.summerTitle',
      taskKeys: ['home.summerT1', 'home.summerT2', 'home.summerT3']
    },
    {
      seasonKey: 'home.autumn',
      monthsKey: 'home.autumnMonths',
      icon: 'lucideAward',
      titleKey: 'home.autumnTitle',
      taskKeys: ['home.autumnT1', 'home.autumnT2', 'home.autumnT3']
    },
    {
      seasonKey: 'home.winter',
      monthsKey: 'home.winterMonths',
      icon: 'lucideShieldCheck',
      titleKey: 'home.winterTitle',
      taskKeys: ['home.winterT1', 'home.winterT2', 'home.winterT3']
    }
  ];

  readonly detectedConditions: string[] = [
    'Black Scorch',
    'Fusarium Wilt',
    'Parlatoria Blanchardi',
    'Leaf Spots',
    'Rachis Blight',
    'Potassium Deficiency',
    'Magnesium Deficiency',
    'Manganese Deficiency'
  ];

  readonly specialists: PalmSpecialist[] = [
    {
      nameKey: 'home.spec1Name',
      titleKey: 'home.spec1Title',
      regionKey: 'home.spec1Region',
      expKey: 'home.spec1Exp',
      image: '/images/specialist-1.jpg',
      tagKey: 'home.spec1Tag',
      bioKey: 'home.spec1Bio',
      tipKey: 'home.spec1Tip'
    },
    {
      nameKey: 'home.spec2Name',
      titleKey: 'home.spec2Title',
      regionKey: 'home.spec2Region',
      expKey: 'home.spec2Exp',
      image: '/images/specialist-2.jpg',
      tagKey: 'home.spec2Tag',
      bioKey: 'home.spec2Bio',
      tipKey: 'home.spec2Tip'
    }
  ];
}
