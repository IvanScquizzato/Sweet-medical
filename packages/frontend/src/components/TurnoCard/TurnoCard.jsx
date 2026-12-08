import React,{useEffect, useState} from 'react'
import { Card, Tag, Button, Typography,Modal } from 'antd';
import { toast } from '../../utils/toast.js'
import "./TurnoCard.css"
import { EnvironmentOutlined} from '@ant-design/icons';
import { VentanaReservaTurno } from '../VentanaReservaTurno/VentanaReservaTurno.jsx';

const { Title, Text, Paragraph } = Typography;
const TurnoCard = ({turno, preseleccionados, setPreseleccionados, onReservaExitosa, onReservaFallida, appModal}) => {
    const [buttonState, setButtonState] = useState(false)
    const [modal, contextHolder] = Modal.useModal();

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

    const formatearCobertura = (cobertura) => {
        if (cobertura === 'SIN_COBERTURA'){
            return 'Sin cobertura'
        }
        return 'Cobertura ' + cobertura.toLowerCase()
    }
    
    const preseleccionarTurno = ()=>{
        if(!preseleccionados.some(p=>p.fecha === turno.fecha))
        {
            setPreseleccionados([...preseleccionados, turno])
        }
        else{
            toast.warning('Ya tienes un turno preseleccionado para esta fecha');
        }
        
    }

    useEffect(()=>{
        if(preseleccionados.map(t => t.turnoId).includes(turno.turnoId)){
            setButtonState(true)
        }
        else{
            setButtonState(false)
        }
    },[preseleccionados, turno.turnoId])
    return (
        <Card 
            hoverable
            className='turno-card borde-y-sombra-debil' 
            title={formatearFecha(turno.fecha)}
            style={{cursor: 'default'}}
            styles={{
                
                header:{
                    fontFamily: 'ui-sans-serif, system-ui, sans-serif',
                    fontWeight: '600',
                    color:'rgb(100 116 139)',
                    fontSize:'0.8rem'
                }
            }}
            
            
            actions={[ <Button size="small" disabled={buttonState} onClick={preseleccionarTurno}>
                {buttonState ? 'Preseleccionado':'Preseleccionar' }</Button>,
                <Button size="small" onClick={() => {
                    modal.confirm({ ...VentanaReservaTurno(
                        [turno],
                        () => onReservaExitosa?.([turno]),
                        () => onReservaFallida?.([turno]),
                        appModal,
                    ),
                    mask: { blur: true } });}}>Reservar</Button>]}>
            <div>
                <Title className="turno-medico" level={5}style={{ 
                        margin: 0,  
                        fontWeight: 'var(--var-font-black-weight)',
                        fontFamily: 'var(--var-font-black-family)'
                    }}>
                    {turno.medico.nombre}
                </Title>
        
                
                <div className="turno-card-servicios">
                    {(turno.especialidad?.nombre || turno.practica?.nombre) && (
                        <span className="turno-card-servicio">
                            {turno.especialidad?.nombre}
                            {turno.especialidad?.nombre && turno.practica?.nombre && ' • '}
                            {turno.practica?.nombre}
                        </span>
                    )}
                </div>
                <div className='turno-sede'>
                    <EnvironmentOutlined aria-hidden="true" />
                    <Text className='turno-sede-texto'>{turno.sede.nombre}</Text>
                </div>
                
                <div className="turno-precio">
                    <Text strong  size="small" style={{
                       fontFamily: 'var(--var-font-black-family)',
                       fontWeight: 'var(--var-font-black-weight)'
                    }}>Monto a pagar: ${turno.montoAPagar} 
                    <Tag color="blue" className='turno-cobertura'> {formatearCobertura(turno.cobertura)}</Tag></Text>
                </div>
            </div>
            {contextHolder}
        </Card>
    )
}
export default TurnoCard