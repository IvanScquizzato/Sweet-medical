import React from 'react';
import { Button, Typography } from 'antd';
import './TurnoCardPreseleccion.css'

const {Text} = Typography
const TurnoCardPreseleccion = ({turno, preseleccionados, setPreseleccionados}) => {
    const formatearFecha = (fechaIso) => {
            const fecha = new Date(fechaIso);
            return fecha.toLocaleString('es-AR', {
                weekday: 'long',   
                day: 'numeric',    
                month: 'long',     
                hour: '2-digit',   
                minute: '2-digit'  
            });
        };
    

    return (
        <div className='preseleccion-container'>
            <div className='medico-fecha-servicio-container'>
                <p className='preseleccion-medico'>{turno.medico.nombre}</p>
                <p className='preseleccion-fecha' >{formatearFecha(turno.fecha)}</p>
                <p className='preseleccion-servicio'>
                    {(turno.especialidad ? turno.especialidad.nombre:'') + (turno.practica ? " • " + turno.practica.nombre:"") }</p>
            </div>
            <div className='monto-boton-container'>
                <Text strong className='preseleccion-monto' >{"$" + turno.montoAPagar}</Text>
                <Button aria-label={`Quitar turno preseleccionado para ${turno.fecha}`}
                style={{padding:'4px 10px', height:'auto'}} onClick={
                    ()=>setPreseleccionados(preseleccionados
                    .filter(t=>t.turnoId !==turno.turnoId))}>Quitar</Button>
            </div>
        </div>
    )
    }
    

export default TurnoCardPreseleccion