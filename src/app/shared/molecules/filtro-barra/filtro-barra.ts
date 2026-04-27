import { Component, inject, input, output } from '@angular/core';
import { ReactiveFormsModule, FormBuilder } from '@angular/forms';
import { InputText } from 'primeng/inputtext';
import { Select } from 'primeng/select';
import { DatePicker } from 'primeng/datepicker';
import { BotonPrimario } from '../../atoms/boton-primario/boton-primario';
import type { FiltroBarraValues, SelectItem } from '../../../core/models/filtro-barra.model';

/**
 * Molécula: Barra de filtros reutilizable.
 *
 * Compone: PrimeNG InputText + Select (Dropdown) + DatePicker (Calendar)
 * + BotonPrimario + enlace "Limpiar filtros".
 *
 * Emite los valores del formulario al hacer clic en "Buscar"
 * y un evento vacío al hacer clic en "Limpiar filtros".
 *
 * @example
 * <app-filtro-barra
 *   [categorias]="categorias()"
 *   (buscar)="onBuscar($event)"
 *   (limpiar)="onLimpiar()"
 * />
 *
 * Validates: Requirements 7.2, 7.3, 7.4
 */
@Component({
  selector: 'app-filtro-barra',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    InputText,
    Select,
    DatePicker,
    BotonPrimario,
  ],
  templateUrl: './filtro-barra.html',
  styleUrl: './filtro-barra.scss',
})
export class FiltroBarra {
  /** Opciones disponibles para el dropdown de categoría. */
  readonly categorias = input<SelectItem[]>([]);

  /** Emite los valores actuales del formulario al ejecutar búsqueda. */
  readonly buscar = output<FiltroBarraValues>();

  /** Emite cuando el usuario solicita limpiar todos los filtros. */
  readonly limpiar = output<void>();

  /** Formulario reactivo con los tres campos de filtro. */
  protected readonly form = inject(FormBuilder).group({
    texto: [''],
    categoria: [null as string | null],
    fecha: [null as Date | null],
  });

  /** Emite los valores del formulario como evento de búsqueda. */
  protected onBuscar(): void {
    const { texto, categoria, fecha } = this.form.getRawValue();
    this.buscar.emit({
      texto: texto ?? '',
      categoria: categoria ?? null,
      fecha: fecha ?? null,
    });
  }

  /** Restablece el formulario y emite el evento de limpieza. */
  protected onLimpiar(): void {
    this.form.reset({ texto: '', categoria: null, fecha: null });
    this.limpiar.emit();
  }
}
