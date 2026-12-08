import React from "react";
import { Typography, Modal } from 'antd'
import './VentanaReservaTurno.css'
import TurnoCardConfirmacion from '../TurnoCardConfirmacion/TurnoCardConfirmacion.jsx'
import { reservarTurno } from '../../services/turnoService.js'
import { toast } from '../../utils/toast.js'

const {Title} = Typography

const esTurnoNoDisponible = (mensaje) =>
  mensaje?.toLowerCase().includes('no esta disponible') ||
  mensaje?.toLowerCase().includes('no está disponible');

export const VentanaReservaTurno = (turnos, onReservaExitosa, onReservaFallida, modalApi) => {
  let errorPendiente = null;

  const mostrarErrorReserva = () => {
    if (!errorPendiente) return;

    const mensaje = errorPendiente.message || 'Error al reservar el turno';
    errorPendiente = null;

    if (esTurnoNoDisponible(mensaje)) {
      (modalApi ?? Modal).error({
        title: 'Turno no disponible',
        content: 'El turno ya no se encuentra disponible',
        okText: 'Entendido',
        onOk: () => onReservaFallida?.(turnos),
      });
    } else {
      toast.error(mensaje);
    }
  };

  return {
    title: 'Confirmacion reserva',
    width:'80%',
    content: <> <Title style={{fontSize:'1.5rem'}}>Desea reservar {turnos.length>1 ? 'los siguientes turnos':'el siguiente turno'}?</Title>
    <div className="turnos-container-confirmacion">
      {turnos.map(t=><TurnoCardConfirmacion key={t.turnoId} turno={t}/>)}
    </div></>,
    onOk: async () => {
      const errores = [];
      const exitosos = [];

      for (const turno of turnos) {
        try {
          await reservarTurno(turno.turnoId);
          exitosos.push(turno);
        } catch (error) {
          errores.push(error);
        }
      }

      if (errores.length > 0) {
        if (exitosos.length > 0) {
          toast.error('Los turnos preseleccionados se solapaban. Solo se reservaron algunos.');
          onReservaExitosa?.(exitosos);
        } else if (esTurnoNoDisponible(errores[0].message)) {
          errorPendiente = errores[0];
        } else {
          toast.error(errores[0].message || 'Error al reservar el turno');
        }
      } else {
        toast.success(
          turnos.length > 1 ? 'Turnos reservados exitosamente' : 'Turno reservado exitosamente'
        );
        onReservaExitosa?.(turnos);
      }
    },
    afterClose: mostrarErrorReserva,
  }

};
