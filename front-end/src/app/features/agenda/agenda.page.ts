import { CommonModule } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { firstValueFrom } from 'rxjs';

import { ButtonModule } from 'primeng/button';
import { SelectModule } from 'primeng/select';
import { TooltipModule } from 'primeng/tooltip';
import { AppointmentsService } from '@/app/features/appointments/appointments.service';
import {
  AgendaEntry,
  AgendaRangeBoard,
  AgendaRangeProfessional,
  AgendaScheduleBlock,
  AgendaProfessional,
  AppointmentStatus,
  DailyAgendaBoard,
} from '@/app/features/appointments/appointments.model';

const HOUR_ROW_HEIGHT = 76;
const WEEKDAY_LABELS = ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom'];

type AgendaViewMode = 'day' | 'week' | 'month';

type CalendarCell = {
  date: string;
  dayNumber: number;
  isCurrentMonth: boolean;
  appointments: AgendaEntry[];
};

type WeekDayColumn = {
  date: string;
  label: string;
  shortLabel: string;
  dayNumber: number;
  isToday: boolean;
  appointments: AgendaEntry[];
};

@Component({
  selector: 'app-agenda-page',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule, ButtonModule, SelectModule, TooltipModule],
  template: `
    <section class="space-y-6">
      <div class="flex items-start justify-between gap-4">
        <div>
          <div class="text-3xl font-semibold tracking-tight">Agenda</div>
          <div class="mt-1 text-sm opacity-70">{{ viewDescription() }}</div>
        </div>

        <a pButton routerLink="/appointments" icon="pi pi-plus" label="Novo agendamento"></a>
      </div>

      <div class="rounded-[2rem] border border-surface-200 bg-white p-5 shadow-sm dark:border-surface-700 dark:bg-surface-900">
        <div class="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
          <div class="flex flex-wrap items-center gap-3">
            <button
              pButton
              type="button"
              icon="pi pi-chevron-left"
              class="p-button-text p-button-rounded"
              (click)="navigate(-1)"
            ></button>

            <div>
              <div class="text-xl font-semibold">{{ headerTitle() }}</div>
              <div class="text-sm opacity-60">{{ headerSubtitle() }}</div>
            </div>

            <button
              pButton
              type="button"
              icon="pi pi-chevron-right"
              class="p-button-text p-button-rounded"
              (click)="navigate(1)"
            ></button>

            @if (showTodayButton()) {
              <button
                pButton
                type="button"
                icon="pi pi-calendar"
                label="Hoje"
                class="p-button-outlined"
                (click)="goToToday()"
              ></button>
            }

            <div class="ml-2 inline-flex overflow-hidden rounded-full border border-surface-200 dark:border-surface-700">
              @for (mode of viewModes; track mode.value) {
                <button
                  pButton
                  type="button"
                  [label]="mode.label"
                  [icon]="mode.icon"
                  [text]="selectedView() !== mode.value"
                  [severity]="selectedView() === mode.value ? 'contrast' : 'secondary'"
                  [ngClass]="
                    selectedView() === mode.value
                      ? 'rounded-none border-0 !bg-primary !text-primary-contrast shadow-md'
                      : 'rounded-none border-0 !bg-transparent !text-surface-600 hover:!bg-surface-100 dark:!text-surface-300 dark:hover:!bg-surface-800'
                  "
                  (click)="changeView(mode.value)"
                ></button>
              }
            </div>
          </div>

          <div class="flex flex-col gap-3 lg:flex-row lg:items-center">
            <div class="flex flex-wrap gap-4 text-sm">
              @for (legend of statusLegend; track legend.status) {
                <div class="flex items-center gap-2">
                  <span class="h-3 w-3 rounded-full" [style.background]="legend.color"></span>
                  <span class="opacity-80">{{ legend.label }}</span>
                </div>
              }
            </div>

            <p-select
              class="min-w-64"
              [options]="professionalFilterOptions()"
              [ngModel]="selectedProfessionalId()"
              (ngModelChange)="onProfessionalFilterChange($event)"
              optionLabel="name"
              optionValue="id"
              [filter]="true"
              filterBy="name"
              placeholder="Todos profissionais"
            ></p-select>
          </div>
        </div>
      </div>

      @if (selectedView() === 'day') {
        <div class="overflow-x-auto rounded-[2rem] border border-surface-200 bg-white shadow-sm dark:border-surface-700 dark:bg-surface-900">
          @if (dailyBoard()) {
            <div class="min-w-[980px]">
              <div
                class="grid border-b border-surface-200 dark:border-surface-700"
                [style.gridTemplateColumns]="'88px repeat(' + visibleDayProfessionals().length + ', minmax(220px, 1fr))'"
              >
                <div class="border-r border-surface-200 px-4 py-4 text-sm font-semibold dark:border-surface-700">Horário</div>
                @for (professional of visibleDayProfessionals(); track professional.id) {
                  <div class="border-r border-surface-200 px-4 py-4 last:border-r-0 dark:border-surface-700">
                    <div class="flex items-center gap-3">
                      <div class="flex h-10 w-10 items-center justify-center rounded-full bg-surface-100 text-sm font-semibold text-primary dark:bg-surface-800">
                        {{ initials(professional.name) }}
                      </div>
                      <div class="min-w-0">
                        <div class="truncate font-semibold">{{ professional.name }}</div>
                        <div class="text-sm opacity-60">
                          @if (professional.isWorkingDay) {
                            {{ professional.workStartTime }} - {{ professional.workEndTime }}
                          } @else {
                            Indisponível hoje
                          }
                        </div>
                      </div>
                    </div>
                  </div>
                }
              </div>

              <div
                class="grid"
                [style.gridTemplateColumns]="'88px repeat(' + visibleDayProfessionals().length + ', minmax(220px, 1fr))'"
              >
                <div class="border-r border-surface-200 dark:border-surface-700">
                  @for (hour of dayTimeSlots(); track hour) {
                    <div
                      class="border-b border-surface-200 px-4 py-3 text-sm text-surface-600 dark:border-surface-700 dark:text-surface-300"
                      [style.height.px]="hourRowHeight"
                    >
                      {{ hour }}
                    </div>
                  }
                </div>

                @for (professional of visibleDayProfessionals(); track professional.id) {
                  <div class="relative border-r border-surface-200 last:border-r-0 dark:border-surface-700">
                    <div
                      class="relative"
                      [style.height.px]="dayBoardHeight()"
                      style="background-image: linear-gradient(to bottom, rgba(148,163,184,.18) 1px, transparent 1px); background-size: 100% 76px;"
                    >
                      @if (professional.isWorkingDay && professional.breakStartTime && professional.breakEndTime) {
                        <div
                          class="absolute inset-x-3 rounded-2xl bg-surface-100/80 dark:bg-surface-800/70"
                          [style.top.px]="rangeTop(dailyBoard()!.startHour, professional.breakStartTime)"
                          [style.height.px]="rangeHeight(dailyBoard()!.startHour, dailyBoard()!.endHour, professional.breakStartTime, professional.breakEndTime)"
                        ></div>
                      }

                      @for (block of dayBlocksByProfessional(professional.id); track block.id + '-' + block.startTime + '-' + block.endTime) {
                        <div
                          class="absolute inset-x-2 rounded-2xl border px-3 py-2 shadow-sm"
                          [ngClass]="blockClasses(block.blockType)"
                          [style.top.px]="rangeTop(dailyBoard()!.startHour, block.startTime)"
                          [style.height.px]="rangeHeight(dailyBoard()!.startHour, dailyBoard()!.endHour, block.startTime, block.endTime)"
                        >
                          <div class="flex items-start gap-2">
                            <span class="mt-1 h-2.5 w-2.5 shrink-0 rounded-full" [style.background]="blockColor(block.blockType)"></span>
                            <div class="min-w-0">
                              <div class="truncate text-sm font-semibold">{{ blockLabel(block.blockType) }}</div>
                              <div class="truncate text-sm opacity-80">{{ block.reason || 'Agenda bloqueada' }}</div>
                              <div class="text-xs opacity-60">{{ block.startTime }} - {{ block.endTime }}</div>
                            </div>
                          </div>
                        </div>
                      }

                      @for (entry of dayEntriesByProfessional(professional.id); track entry.id) {
                        <div
                          class="absolute inset-x-2 overflow-hidden rounded-2xl border px-3 py-2 shadow-sm"
                          [ngClass]="entryClasses(entry.status)"
                          [style.top.px]="rangeTop(dailyBoard()!.startHour, entry.startTime)"
                          [style.height.px]="rangeHeight(dailyBoard()!.startHour, dailyBoard()!.endHour, entry.startTime, entry.endTime)"
                          [pTooltip]="entryTooltip(entry)"
                          tooltipPosition="top"
                        >
                          <div class="flex h-full min-h-0 items-start gap-2">
                            <span class="mt-1 h-2.5 w-2.5 shrink-0 rounded-full" [style.background]="statusColor(entry.status)"></span>
                            <div class="flex min-h-0 min-w-0 flex-1 flex-col justify-between">
                              <div class="min-w-0">
                                <div class="truncate text-sm font-semibold">{{ entry.customer.name }}</div>
                                <div class="truncate text-xs opacity-80">{{ entry.service.name }}</div>
                              </div>
                              <div class="truncate pt-1 text-[11px] font-medium opacity-70">
                                {{ entry.startTime }} - {{ entry.endTime }}
                              </div>
                            </div>
                          </div>
                        </div>
                      }
                    </div>
                  </div>
                }
              </div>
            </div>
          } @else {
            <div class="p-10 text-center text-sm opacity-70">Carregando agenda...</div>
          }
        </div>
      } @else if (selectedView() === 'week') {
        <div class="overflow-x-auto rounded-[2rem] border border-surface-200 bg-white shadow-sm dark:border-surface-700 dark:bg-surface-900">
          @if (rangeBoard()) {
            <div class="min-w-[1100px]">
              <div
                class="grid border-b border-surface-200 dark:border-surface-700"
                [style.gridTemplateColumns]="'72px repeat(7, minmax(140px, 1fr))'"
              >
                <div class="border-r border-surface-200 px-3 py-4 dark:border-surface-700"></div>
                @for (day of weekDays(); track day.date) {
                  <div class="border-r border-surface-200 px-3 py-3 text-center last:border-r-0 dark:border-surface-700">
                    <div class="text-sm opacity-70">{{ day.shortLabel }}</div>
                    <div class="mt-2 inline-flex h-10 w-10 items-center justify-center rounded-full text-lg font-semibold"
                      [ngClass]="day.isToday ? 'bg-primary text-primary-contrast' : ''"
                    >
                      {{ day.dayNumber }}
                    </div>
                  </div>
                }
              </div>

              <div
                class="grid"
                [style.gridTemplateColumns]="'72px repeat(7, minmax(140px, 1fr))'"
              >
                <div class="border-r border-surface-200 dark:border-surface-700">
                  @for (hour of rangeTimeSlots(); track hour) {
                    <div
                      class="border-b border-surface-200 px-3 py-3 text-xs text-surface-600 dark:border-surface-700 dark:text-surface-300"
                      [style.height.px]="hourRowHeight"
                    >
                      {{ hour }}
                    </div>
                  }
                </div>

                @for (day of weekDays(); track day.date) {
                  <div class="relative border-r border-surface-200 last:border-r-0 dark:border-surface-700">
                    <div
                      class="relative"
                      [style.height.px]="rangeBoardHeight()"
                      style="background-image: linear-gradient(to bottom, rgba(148,163,184,.18) 1px, transparent 1px); background-size: 100% 76px;"
                    >
                      @for (entry of day.appointments; track entry.id) {
                        <div
                          class="absolute inset-x-1 overflow-hidden rounded-xl border px-2 py-2 shadow-sm"
                          [ngClass]="entryClasses(entry.status)"
                          [style.top.px]="rangeTop(rangeBoard()!.startHour, entry.startTime)"
                          [style.height.px]="rangeHeight(rangeBoard()!.startHour, rangeBoard()!.endHour, entry.startTime, entry.endTime)"
                          [pTooltip]="entryTooltip(entry)"
                          tooltipPosition="top"
                        >
                          <div class="flex h-full min-h-0 items-start gap-1.5">
                            <span
                              class="mt-1 h-2.5 w-2.5 shrink-0 rounded-full"
                              [style.background]="statusColor(entry.status)"
                            ></span>
                            <div class="flex min-h-0 min-w-0 flex-1 flex-col justify-center leading-tight">
                              <div class="min-w-0">
                                <div class="truncate text-[13px] font-semibold">{{ entry.customer.name }}</div>
                                <div class="truncate text-[11px] opacity-80">{{ entry.service.name }}</div>
                              </div>
                            </div>
                          </div>
                        </div>
                      }
                    </div>
                  </div>
                }
              </div>
            </div>
          } @else {
            <div class="p-10 text-center text-sm opacity-70">Carregando agenda semanal...</div>
          }
        </div>
      } @else {
        <div class="overflow-hidden rounded-[2rem] border border-surface-200 bg-white shadow-sm dark:border-surface-700 dark:bg-surface-900">
          @if (rangeBoard()) {
            <div class="grid grid-cols-7 border-b border-surface-200 dark:border-surface-700">
              @for (label of weekdayLabels; track label) {
                <div class="border-r border-surface-200 px-4 py-4 text-center text-sm font-semibold last:border-r-0 dark:border-surface-700">
                  {{ label }}
                </div>
              }
            </div>

            <div class="grid grid-cols-7">
              @for (cell of monthCells(); track cell.date) {
                <div class="min-h-40 border-r border-b border-surface-200 p-3 last:border-r-0 dark:border-surface-700">
                  <div
                    class="mb-3 inline-flex h-8 w-8 items-center justify-center rounded-full text-sm font-semibold"
                    [ngClass]="isToday(cell.date) ? 'bg-primary text-primary-contrast' : cell.isCurrentMonth ? '' : 'opacity-40'"
                  >
                    {{ cell.dayNumber }}
                  </div>

                  <div class="space-y-1.5">
                    @for (entry of visibleMonthEntries(cell.appointments); track entry.id) {
                      <div
                        class="truncate rounded-lg px-2 py-1 text-xs"
                        [ngClass]="monthEntryClasses(entry.status)"
                        [pTooltip]="entryTooltip(entry)"
                        tooltipPosition="top"
                      >
                        <span class="font-semibold">{{ entry.startTime }}</span>
                        <span class="ml-1">{{ entry.customer.name }}</span>
                      </div>
                    }

                    @if (cell.appointments.length > 3) {
                      <div class="text-xs font-medium opacity-70">+{{ cell.appointments.length - 3 }} mais</div>
                    }
                  </div>
                </div>
              }
            </div>
          } @else {
            <div class="p-10 text-center text-sm opacity-70">Carregando agenda mensal...</div>
          }
        </div>
      }
    </section>
  `,
})
export class AgendaPageComponent {
  private readonly appointmentsService = inject(AppointmentsService);

  readonly hourRowHeight = HOUR_ROW_HEIGHT;
  readonly weekdayLabels = WEEKDAY_LABELS;
  readonly selectedDate = signal(this.defaultDate());
  readonly selectedView = signal<AgendaViewMode>('day');
  readonly selectedProfessionalId = signal<string>('');
  readonly dailyBoard = signal<DailyAgendaBoard | null>(null);
  readonly rangeBoard = signal<AgendaRangeBoard | null>(null);
  readonly allProfessionals = signal<Array<AgendaProfessional | AgendaRangeProfessional>>([]);

  readonly viewModes = [
    { value: 'day' as AgendaViewMode, label: 'Dia', icon: 'pi pi-calendar' },
    { value: 'week' as AgendaViewMode, label: 'Semana', icon: 'pi pi-calendar-clock' },
    { value: 'month' as AgendaViewMode, label: 'Mês', icon: 'pi pi-calendar-plus' },
  ];

  readonly statusLegend = [
    { status: 'CONFIRMED' as AppointmentStatus, label: 'Confirmado', color: '#10b981' },
    { status: 'PENDING' as AppointmentStatus, label: 'Pendente', color: '#f59e0b' },
    { status: 'COMPLETED' as AppointmentStatus, label: 'Concluído', color: '#3b82f6' },
    { status: 'CANCELED' as AppointmentStatus, label: 'Cancelado', color: '#f87171' },
    { status: 'NO_SHOW' as AppointmentStatus, label: 'Não compareceu', color: '#94a3b8' },
  ];

  readonly visibleDayProfessionals = computed(() => this.dailyBoard()?.professionals ?? []);
  readonly professionalFilterOptions = computed(() => [
    { id: '', name: 'Todos profissionais' },
    ...this.allProfessionals().map((item) => ({ id: item.id, name: item.name })),
  ]);
  readonly dayTimeSlots = computed(() => this.buildTimeSlots(this.dailyBoard()?.startHour, this.dailyBoard()?.endHour));
  readonly rangeTimeSlots = computed(() => this.buildTimeSlots(this.rangeBoard()?.startHour, this.rangeBoard()?.endHour));
  readonly dayBoardHeight = computed(() => this.dayTimeSlots().length * this.hourRowHeight);
  readonly rangeBoardHeight = computed(() => this.rangeTimeSlots().length * this.hourRowHeight);
  readonly weekDays = computed<WeekDayColumn[]>(() => {
    const range = this.rangeBoard();
    if (!range) return [];

    return this.getWeekDates(this.selectedDate()).map((date) => ({
      date,
      label: this.formatWeekday(date),
      shortLabel: this.formatWeekday(date, true),
      dayNumber: Number(date.slice(8, 10)),
      isToday: this.isToday(date),
      appointments: this.entriesByDate(date),
    }));
  });
  readonly showTodayButton = computed(() => this.selectedDate() !== this.defaultDate());
  readonly monthCells = computed<CalendarCell[]>(() => {
    const range = this.rangeBoard();
    if (!range) return [];

    return this.getMonthCalendarDates(this.selectedDate()).map((date) => ({
      date,
      dayNumber: Number(date.slice(8, 10)),
      isCurrentMonth: date.slice(0, 7) === this.selectedDate().slice(0, 7),
      appointments: this.entriesByDate(date),
    }));
  });

  constructor() {
    void this.loadAgenda();
  }

  viewDescription(): string {
    if (this.selectedView() === 'week') return 'Visão semanal da agenda.';
    if (this.selectedView() === 'month') return 'Visão mensal da agenda.';
    return 'Visão diária por profissional.';
  }

  headerTitle(): string {
    if (this.selectedView() === 'week') {
      const weekDates = this.getWeekDates(this.selectedDate());
      return `${this.formatShortDate(weekDates[0])} - ${this.formatShortDate(weekDates[6])}`;
    }

    if (this.selectedView() === 'month') {
      const [year, month] = this.selectedDate().split('-').map(Number);
      return new Intl.DateTimeFormat('pt-BR', {
        month: 'long',
        year: 'numeric',
      }).format(new Date(year, month - 1, 1));
    }

    const [year, month, day] = this.selectedDate().split('-').map(Number);
    return new Intl.DateTimeFormat('pt-BR', {
      weekday: 'long',
      day: '2-digit',
      month: 'long',
    }).format(new Date(year, month - 1, day));
  }

  headerSubtitle(): string {
    if (this.selectedView() === 'month') {
      return this.selectedDate().slice(0, 7);
    }

    if (this.selectedView() === 'week') {
      return this.selectedDate();
    }

    const [year] = this.selectedDate().split('-');
    return year;
  }

  async changeView(view: AgendaViewMode): Promise<void> {
    if (this.selectedView() === view) return;
    this.selectedView.set(view);
    await this.loadAgenda();
  }

  async navigate(offset: number): Promise<void> {
    const current = new Date(`${this.selectedDate()}T00:00:00`);

    if (this.selectedView() === 'month') {
      current.setMonth(current.getMonth() + offset);
    } else if (this.selectedView() === 'week') {
      current.setDate(current.getDate() + offset * 7);
    } else {
      current.setDate(current.getDate() + offset);
    }

    this.selectedDate.set(this.toDateInput(current));
    await this.loadAgenda();
  }

  async onProfessionalFilterChange(professionalId: string): Promise<void> {
    this.selectedProfessionalId.set(professionalId);
    await this.loadAgenda();
  }

  async goToToday(): Promise<void> {
    this.selectedDate.set(this.defaultDate());
    await this.loadAgenda();
  }

  initials(name: string): string {
    return name
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() ?? '')
      .join('');
  }

  dayEntriesByProfessional(professionalId: string): AgendaEntry[] {
    return (this.dailyBoard()?.appointments ?? []).filter((item) => item.professionalId === professionalId);
  }

  dayBlocksByProfessional(professionalId: string): AgendaScheduleBlock[] {
    return (this.dailyBoard()?.scheduleBlocks ?? []).filter((item) => item.professionalId === professionalId);
  }

  entriesByDate(date: string): AgendaEntry[] {
    return (this.rangeBoard()?.appointments ?? [])
      .filter((item) => item.appointmentDate === date)
      .sort((a, b) => a.startTime.localeCompare(b.startTime));
  }

  visibleMonthEntries(entries: AgendaEntry[]): AgendaEntry[] {
    return entries.slice(0, 3);
  }

  entryTooltip(entry: AgendaEntry): string {
    return `${entry.customer.name}\n${entry.service.name}\n${this.formatAgendaDate(entry.appointmentDate)} · ${entry.startTime} - ${entry.endTime}`;
  }

  rangeTop(boardStart: string, startTime: string): number {
    const start = this.toMinutes(boardStart);
    const safeStart = Math.max(this.toMinutes(startTime), start);
    return ((safeStart - start) / 60) * this.hourRowHeight + 4;
  }

  rangeHeight(boardStart: string, boardEnd: string, startTime: string, endTime: string): number {
    const start = this.toMinutes(boardStart);
    const end = this.toMinutes(boardEnd);
    const safeStart = Math.max(this.toMinutes(startTime), start);
    const safeEnd = Math.min(this.toMinutes(endTime), end);
    return Math.max(((safeEnd - safeStart) / 60) * this.hourRowHeight - 8, 36);
  }

  statusColor(status: AppointmentStatus): string {
    const match = this.statusLegend.find((item) => item.status === status);
    return match?.color ?? '#94a3b8';
  }

  entryClasses(status: AppointmentStatus): string {
    if (status === 'CONFIRMED') return 'border-emerald-300 bg-emerald-50 text-emerald-900';
    if (status === 'PENDING') return 'border-amber-300 bg-amber-50 text-amber-900';
    if (status === 'COMPLETED') return 'border-blue-300 bg-blue-50 text-blue-900';
    if (status === 'CANCELED') return 'border-rose-300 bg-rose-50 text-rose-900';
    return 'border-slate-300 bg-slate-100 text-slate-800';
  }

  monthEntryClasses(status: AppointmentStatus): string {
    if (status === 'CONFIRMED') return 'bg-emerald-50 text-emerald-900';
    if (status === 'PENDING') return 'bg-amber-50 text-amber-900';
    if (status === 'COMPLETED') return 'bg-blue-50 text-blue-900';
    if (status === 'CANCELED') return 'bg-rose-50 text-rose-900';
    return 'bg-slate-100 text-slate-800';
  }

  blockLabel(type: AgendaScheduleBlock['blockType']): string {
    if (type === 'VACATION') return 'Férias';
    if (type === 'DAY_OFF') return 'Folga';
    if (type === 'TRAINING') return 'Treinamento';
    if (type === 'LUNCH') return 'Almoço';
    return 'Reunião';
  }

  blockColor(type: AgendaScheduleBlock['blockType']): string {
    if (type === 'VACATION') return '#6366f1';
    if (type === 'DAY_OFF') return '#64748b';
    if (type === 'TRAINING') return '#a855f7';
    if (type === 'LUNCH') return '#f59e0b';
    return '#3b82f6';
  }

  blockClasses(type: AgendaScheduleBlock['blockType']): string {
    if (type === 'VACATION') return 'border-indigo-300 bg-indigo-50/95 text-indigo-900';
    if (type === 'DAY_OFF') return 'border-slate-300 bg-slate-100/95 text-slate-900';
    if (type === 'TRAINING') return 'border-violet-300 bg-violet-50/95 text-violet-900';
    if (type === 'LUNCH') return 'border-amber-300 bg-amber-50/95 text-amber-900';
    return 'border-blue-300 bg-blue-50/95 text-blue-900';
  }

  isToday(date: string): boolean {
    return date === this.defaultDate();
  }

  private async loadAgenda(): Promise<void> {
    if (this.selectedView() === 'day') {
      const board = await firstValueFrom(
        this.appointmentsService.getDailyAgenda(
          this.selectedDate(),
          this.selectedProfessionalId() || undefined,
        ),
      );

      this.dailyBoard.set(board);
      this.rangeBoard.set(null);
      this.allProfessionals.set(board.professionals);
      return;
    }

    const [startDate, endDate] =
      this.selectedView() === 'week'
        ? [this.getWeekDates(this.selectedDate())[0], this.getWeekDates(this.selectedDate())[6]]
        : [this.getMonthCalendarDates(this.selectedDate())[0], this.getMonthCalendarDates(this.selectedDate()).slice(-1)[0]];

    const board = await firstValueFrom(
      this.appointmentsService.getAgendaRange(
        startDate,
        endDate,
        this.selectedProfessionalId() || undefined,
      ),
    );

    this.rangeBoard.set(board);
    this.dailyBoard.set(null);
    this.allProfessionals.set(board.professionals);
  }

  private buildTimeSlots(startHour?: string, endHour?: string): string[] {
    if (!startHour || !endHour) return [];

    const start = this.toMinutes(startHour);
    const end = this.toMinutes(endHour);
    const slots: string[] = [];

    for (let time = start; time < end; time += 60) {
      slots.push(this.fromMinutes(time));
    }

    return slots;
  }

  private getWeekDates(referenceDate: string): string[] {
    const current = new Date(`${referenceDate}T00:00:00`);
    const day = current.getDay();
    const diff = day === 0 ? -6 : 1 - day;
    current.setDate(current.getDate() + diff);

    return Array.from({ length: 7 }, (_, index) => {
      const item = new Date(current);
      item.setDate(current.getDate() + index);
      return this.toDateInput(item);
    });
  }

  private getMonthCalendarDates(referenceDate: string): string[] {
    const [year, month] = referenceDate.split('-').map(Number);
    const firstDay = new Date(year, month - 1, 1);
    const firstWeekDay = firstDay.getDay();
    const monthStartOffset = firstWeekDay === 0 ? -6 : 1 - firstWeekDay;
    firstDay.setDate(firstDay.getDate() + monthStartOffset);

    return Array.from({ length: 42 }, (_, index) => {
      const item = new Date(firstDay);
      item.setDate(firstDay.getDate() + index);
      return this.toDateInput(item);
    });
  }

  private formatWeekday(date: string, short = false): string {
    const [year, month, day] = date.split('-').map(Number);
    return new Intl.DateTimeFormat('pt-BR', {
      weekday: short ? 'short' : 'long',
    }).format(new Date(year, month - 1, day));
  }

  private formatShortDate(date: string): string {
    const [year, month, day] = date.split('-');
    return `${day}/${month}/${year}`;
  }

  private formatAgendaDate(date: string): string {
    const [year, month, day] = date.split('-');
    return `${day}/${month}/${year}`;
  }

  private defaultDate(): string {
    return this.toDateInput(new Date());
  }

  private toDateInput(date: Date): string {
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(
      date.getDate(),
    ).padStart(2, '0')}`;
  }

  private toMinutes(value: string): number {
    const [hours, minutes] = value.split(':').map(Number);
    return hours * 60 + minutes;
  }

  private fromMinutes(value: number): string {
    const hours = Math.floor(value / 60)
      .toString()
      .padStart(2, '0');
    const minutes = (value % 60).toString().padStart(2, '0');
    return `${hours}:${minutes}`;
  }
}
