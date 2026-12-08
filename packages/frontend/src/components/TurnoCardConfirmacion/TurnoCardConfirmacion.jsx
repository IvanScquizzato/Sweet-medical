import React from 'react'
import { Card, Tag, Typography } from 'antd';
import { EnvironmentOutlined} from '@ant-design/icons';

const { Title, Text } = Typography;
const TurnoCardConfirmacion = ({turno}) => {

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
    
    return (
        <Card 
            className='turno-card borde-y-sombra-debil' 
            title={formatearFecha(turno.fecha)}
            styles={{
                header:{
                    fontFamily: 'ui-sans-serif, system-ui, sans-serif',
                    fontWeight: '600',
                    color:'rgb(100 116 139)',
                    fontSize:'0.8rem'
                }
            }}
            >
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
                    <EnvironmentOutlined aria-hidden='true'/>
                    <Text className='turno-sede-texto'>{turno.sede.nombre}</Text>
                </div>
                
                <div className="turno-precio">
                    <Text strong  size="small" style={{
                       fontFamily: 'var(--var-font-black-family)',
                       fontWeight: 'var(--var-font-black-weight)'
                    }}>Monto a pagar: ${turno.montoAPagar} <Tag color="blue"> {formatearCobertura(turno.cobertura)}</Tag></Text>
                </div>
            </div>
            
        </Card>
    )
}
export default TurnoCardConfirmacion