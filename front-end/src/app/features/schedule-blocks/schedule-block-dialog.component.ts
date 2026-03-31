import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, OnChanges, Output, SimpleChanges, inject } from '@angular/core';
import { FormBuilder, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';

import { ButtonModule } from 'primeng/button';
import { CheckboxModule } from 'primeng/checkbox';
import { DialogModule } from 'primeng/dialog';
import { InputTextModule } from 'primeng/inputtext';
import { MultiSelectModule } from 'primeng/multiselect';
import { SelectModule } from 'primeng/select';
import { Weekday } from '@/app/features/professionals/professionals.model';
import {
  ActiveProfessionalOption,
  CreateScheduleBlockDto,
  SCHEDULE_BLOCK_TYPE_OPTIONS,
  SCHEDULE_BLOCK_WEEKDAY_OPTIONS,
  ScheduleBlockEntity,
  ScheduleBlockType,
  UpdateScheduleBlockDto,
} from './schedule-blocks.model';

@Component({
  selector: 'app-schedule-block-dialog',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    DialogModule,
    ButtonModule,
    CheckboxModule,
    InputTextModule,
    MultiSelectModule,
    SelectModule,
  ],
  template: `
    <p-dialog
      [(visible)]="visible"
      [modal]="true"
      [draggable]="false"
      [resizable]="false"
      [dismissableMask]="false"
      [closable]="false"
      styleClass="w-[95vw] max-w-3xl"
      [header]="mode === 'create' ? 'Novo bloqueio' : 'Editar bloqueio'"
    >
      <form [formGroup]="form" (ngSubmit)="submit()" class="space-y-5">
        <div class="space-y-1">
          <div class="text-lg font-semibold">{{ mode === 'create' ? 'Novo bloqueio' : 'Editar bloqueio' }}</div>
          <div class="text-sm opacity-70">
            Bloqueios sobrescrevem pausas dos profissionais e impedem novos agendamentos no período definido.
          </div>
        </div>

        <div class="space-y-3">
          <div class="flex items-center gap-2">
            <p-checkbox
              inputId="all-professionals"
              [binary]="true"
              formControlName="appliesToAllProfessionals"
              (onChange)="onAllProfessionalsToggle()"
            ></p-checkbox>
            <label for="all-professionals" class="text-sm font-medium">Todos os profissionais</label>
          </div>

          @if (!form.controls.appliesToAllProfessionals.value) {
            <div class="space-y-1">
              <label class="text-sm font-medium">Profissionais</label>
              <p-multiSelect
                class="w-full"
                [options]="professionals"
                formControlName="professionalIds"
                optionLabel="name"
                optionValue="id"
                [filter]="true"
                filterBy="name"
                [display]="'chip'"
                defaultLabel="Selecione um ou mais profissionais"
                appendTo="body"
              ></p-multiSelect>
            </div>
          }
        </div>

        <div class="grid gap-4 md:grid-cols-2">
          <div class="space-y-1">
            <label class="text-sm font-medium">Tipo de bloqueio</label>
            <p-select
              class="w-full"
              [options]="typeOptions"
              formControlName="blockType"
              optionLabel="label"
              optionValue="value"
              (onChange)="onTypeChange()"
            ></p-select>
          </div>

          <div class="space-y-3 pt-7">
            <div class="flex items-center gap-2">
              <p-checkbox
                inputId="recurring"
                [binary]="true"
                formControlName="isRecurringWeekly"
                (onChange)="onRecurringToggle()"
              ></p-checkbox>
              <label for="recurring" class="text-sm font-medium">Bloqueio recorrente semanal</label>
            </div>
          </div>
        </div>

        @if (form.controls.isRecurringWeekly.value) {
          <div class="space-y-2">
            <label class="text-sm font-medium">Dias da semana</label>
            <div class="grid gap-2 rounded-2xl border border-surface-200 p-4 dark:border-surface-700 md:grid-cols-4">
              @for (day of weekdayOptions; track day.value) {
                <div class="flex items-center gap-2">
                  <p-checkbox
                    [inputId]="'weekday-' + day.value"
                    [binary]="true"
                    [ngModel]="selectedWeekdays().includes(day.value)"
                    [ngModelOptions]="{ standalone: true }"
                    (onChange)="toggleWeekday(day.value, !!$event.checked)"
                  ></p-checkbox>
                  <label [for]="'weekday-' + day.value" class="text-sm">{{ day.label }}</label>
                </div>
              }
            </div>
          </div>
        }

        <div class="grid gap-4 md:grid-cols-2">
          <div class="space-y-1">
            <label class="text-sm font-medium">Data início</label>
            <input pInputText class="w-full" type="date" formControlName="startDate" />
          </div>

          <div class="space-y-1">
            <label class="text-sm font-medium">Data fim (opcional)</label>
            <input pInputText class="w-full" type="date" formControlName="endDate" />
          </div>
        </div>

        @if (isTimedBlock()) {
          <div class="grid gap-4 md:grid-cols-2">
            <div class="space-y-1">
              <label class="text-sm font-medium">Hora início</label>
              <input pInputText class="w-full" type="time" formControlName="startTime" />
            </div>

            <div class="space-y-1">
              <label class="text-sm font-medium">Hora fim</label>
              <input pInputText class="w-full" type="time" formControlName="endTime" />
            </div>
          </div>
        } @else {
          <div class="rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
            Folga e férias bloqueiam o dia inteiro. Não precisam de horário inicial e final.
          </div>
        }

        <div class="space-y-1">
          <label class="text-sm font-medium">Motivo (opcional)</label>
          <textarea
            class="min-h-28 w-full rounded-2xl border border-surface-200 px-4 py-3 dark:border-surface-700"
            formControlName="reason"
            placeholder="Ex.: treinamento externo, feriado municipal, almoço da equipe..."
          ></textarea>
        </div>

        <div class="flex items-center justify-end gap-2 border-t border-surface-200 pt-4 dark:border-surface-700">
          <button pButton type="button" label="Cancelar" class="p-button-text" (click)="handleCancel()"></button>
          <button
            pButton
            type="submit"
            [label]="mode === 'create' ? 'Criar bloqueio' : 'Salvar'"
            [disabled]="form.invalid"
          ></button>
        </div>
      </form>
    </p-dialog>
  `,
})
export class ScheduleBlockDialogComponent implements OnChanges {
  private readonly fb = inject(FormBuilder);

  @Input() visible = false;
  @Output() visibleChange = new EventEmitter<boolean>();
  @Input() mode: 'create' | 'edit' = 'create';
  @Input() block: ScheduleBlockEntity | null = null;
  @Input() professionals: ActiveProfessionalOption[] = [];
  @Output() save = new EventEmitter<CreateScheduleBlockDto | UpdateScheduleBlockDto>();

  readonly typeOptions = SCHEDULE_BLOCK_TYPE_OPTIONS;
  readonly weekdayOptions = SCHEDULE_BLOCK_WEEKDAY_OPTIONS;

  readonly form = this.fb.group({
    professionalIds: this.fb.nonNullable.control<string[]>([], [Validators.required]),
    appliesToAllProfessionals: this.fb.nonNullable.control(true),
    blockType: this.fb.nonNullable.control<ScheduleBlockType>('VACATION', [Validators.required]),
    isRecurringWeekly: this.fb.nonNullable.control(false),
    recurrenceDays: this.fb.nonNullable.control<Weekday[]>([]),
    startDate: this.fb.nonNullable.control('', [Validators.required]),
    endDate: this.fb.control<string | null>(null),
    startTime: this.fb.control<string | null>(null),
    endTime: this.fb.control<string | null>(null),
    reason: this.fb.control<string | null>(null),
  });

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['visible']?.currentValue === true) {
      this.syncForm();
    }
  }

  selectedWeekdays(): Weekday[] {
    return this.form.controls.recurrenceDays.getRawValue();
  }

  toggleWeekday(day: Weekday, checked: boolean): void {
    const current = this.selectedWeekdays();
    const next = checked
      ? Array.from(new Set([...current, day]))
      : current.filter((item) => item !== day);
    this.form.controls.recurrenceDays.setValue(next);
  }

  onAllProfessionalsToggle(): void {
    if (this.form.controls.appliesToAllProfessionals.value) {
      this.form.controls.professionalIds.setValue([]);
      this.form.controls.professionalIds.disable({ emitEvent: false });
      return;
    }

    this.form.controls.professionalIds.enable({ emitEvent: false });
  }

  onRecurringToggle(): void {
    if (!this.form.controls.isRecurringWeekly.value) {
      this.form.controls.recurrenceDays.setValue([]);
    }
  }

  onTypeChange(): void {
    if (!this.isTimedBlock()) {
      this.form.controls.startTime.setValue(null);
      this.form.controls.endTime.setValue(null);
    }
  }

  isTimedBlock(): boolean {
    const type = this.form.controls.blockType.value;
    return type !== 'VACATION' && type !== 'DAY_OFF';
  }

  submit(): void {
    const value = this.form.getRawValue();
    const payload = {
      professionalIds: value.professionalIds,
      appliesToAllProfessionals: value.appliesToAllProfessionals,
      blockType: value.blockType,
      isRecurringWeekly: value.isRecurringWeekly,
      recurrenceDays: value.recurrenceDays,
      startDate: value.startDate,
      endDate: value.endDate || null,
      startTime: this.isTimedBlock() ? value.startTime || null : null,
      endTime: this.isTimedBlock() ? value.endTime || null : null,
      reason: value.reason?.trim() || null,
    };

    if (this.mode === 'create') {
      this.save.emit(payload);
      return;
    }

    this.save.emit({
      id: this.block!.id,
      ...payload,
    });
  }

  handleCancel(): void {
    this.visible = false;
    this.visibleChange.emit(false);
  }

  private syncForm(): void {
    this.form.reset({
      professionalIds: this.block?.professionals.map((item) => item.id) ?? [],
      appliesToAllProfessionals: this.block?.appliesToAllProfessionals ?? true,
      blockType: this.block?.blockType ?? 'VACATION',
      isRecurringWeekly: this.block?.isRecurringWeekly ?? false,
      recurrenceDays: this.block?.recurrenceDays ?? [],
      startDate: this.block?.startDate ?? this.defaultDate(),
      endDate: this.block?.endDate ?? null,
      startTime: this.block?.startTime ?? null,
      endTime: this.block?.endTime ?? null,
      reason: this.block?.reason ?? null,
    });

    this.onAllProfessionalsToggle();
  }

  private defaultDate(): string {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(
      now.getDate(),
    ).padStart(2, '0')}`;
  }
}
