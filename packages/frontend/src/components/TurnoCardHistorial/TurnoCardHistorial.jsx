import React, {useState} from 'react'
import { useAuth } from '../../hooks/useAuth';
import { Card, Tag, Typography, message, Collapse, List, Spin } from 'antd';
import { toast } from '../../utils/toast.js';
import "./TurnoCardHistorial.css"
import { EnvironmentOutlined, CaretRightFilled } from '@ant-design/icons';
import { getHisorialEstadosTurno } from '../../services/turnoService';

const { Title, Text, Paragraph } = Typography;
const { Panel } = Collapse;

const TurnoCardHistorial = ({ turno }) => {
    const {user} = useAuth()
    const [histEstados, sethistEstados] = useState([]);
    const [historialOpen, setHistorialOpen] = useState(false);
    const [historialCargando, setHistorialCargando] = useState(false);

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

    const obtenerColorEstado = (estado) => {
        const colores = {
            'RESERVADO': 'blue',
            'CONFIRMADO': 'green',
            'REALIZADO': 'cyan',
            'CANCELADO': 'red',
            'PROPUESTA_PENDIENTE': 'orange',
        };
        return colores[estado] || 'default';
    };

    const obtenerTextoEstado = (estado) => {
        const textos = {
            'DISPONIBLE' : 'Disponible',
            'RESERVADO': 'Reservado',
            'CONFIRMADO': 'Confirmado',
            'REALIZADO': 'Realizado',
            'CANCELADO': 'Cancelado',
            'PROPUESTA_PENDIENTE': 'Propuesta Pendiente',
        };
        return textos[estado] || estado;
    };

    const cargarHisotrialDeTurno = async (turno) => {
        setHistorialCargando(true);

        try {
            const resultado = await getHisorialEstadosTurno(turno.turnoId)
            if (resultado) {
                sethistEstados(resultado)
            } else {
                toast.error('Error al cargar el historial de estados');
                sethistEstados([]);
            }
        } catch (error) {
            console.error('Error cargando turnos:', error);
            toast.error('Error al cargar los turnos');
            sethistEstados([]);
        } finally {
            setHistorialCargando(false);
        }
    }

    const handleCollapseChange = async (activeKeys) => {
        const isOpen = activeKeys.length > 0;
        setHistorialOpen(isOpen);

        if (isOpen && histEstados.length === 0) {
            await cargarHisotrialDeTurno(turno);
        }
    }

    let historialItems
    if (histEstados){
        historialItems = histEstados?.map((item, index) => ({
            ...item,
            fecha: item.fecha || item.fechaHora || item.createdAt,
            key: item.id || item.estado + index
        }));
    }
    else {
        historialItems = []
    }

    return (
        <Card
            hoverable
            className='turno-card-historial borde-y-sombra-debil'
            title={formatearFecha(turno.fecha)}
            style={{ cursor: 'default' }}
            styles={{
                header: {
                    fontFamily: 'ui-sans-serif, system-ui, sans-serif',
                    fontWeight: '600',
                    color: 'rgb(100 116 139)',
                    fontSize: '0.8rem'
                }
            }}
        >
            <div>
                    
                {user?.rol === 'PACIENTE' ? (
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 }}>
                        <Title
                            className="turno-medico"
                            level={5}
                            style={{
                                margin: 0,
                                fontWeight: 'var(--var-font-black-weight)',
                                fontFamily: 'var(--var-font-black-family)',
                                flex: 1
                            }}
                        >
                            {turno.medico.nombre}
                        </Title>
                        <Tag color={obtenerColorEstado(turno.estado)} style={{ marginLeft: 8 }}>
                            {obtenerTextoEstado(turno.estado)}
                        </Tag>
                    </div>
                ) : null}
                <div className="turno-card-servicios">
                    <div className="turno-card-servicios-texto">
                        {(turno.especialidad?.nombre || turno.practica?.nombre) && (
                            <span className="turno-card-servicio">
                                {turno.especialidad?.nombre}
                                {turno.especialidad?.nombre && turno.practica?.nombre && ' • '}
                                {turno.practica?.nombre}
                            </span>
                        )}
                    </div>
                    {user?.rol !== 'PACIENTE' ? (
                        <Tag className="turno-card-estado" color={obtenerColorEstado(turno.estado)}>
                            {obtenerTextoEstado(turno.estado)}
                        </Tag>
                    ) : null}
                </div>


                <div className='turno-sede'>
                    <EnvironmentOutlined />
                    <Text className='turno-sede-texto'>{turno.sede.nombre}</Text>
                </div>

                {turno.estado === 'CANCELADO' && turno.motivo && (
                    <div className="turno-motivo-cancelacion">
                        <Text type="danger" strong>Motivo de cancelación: </Text>
                        <Text type="danger">{turno.motivo}</Text>
                    </div>
                )}

                <Collapse ghost onChange={handleCollapseChange} activeKey={historialOpen ? ['1'] : []}>
                    <Panel header={
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                            <Text>Historial de Estados</Text>
                        </div>
                    } key="1">
                        {historialCargando ? (
                            <div style={{ textAlign: 'center', padding: '16px 0' }}>
                                <Spin />
                            </div>
                        ) : histEstados!==null && historialItems?.length > 0 ? (
                            <List
                                dataSource={historialItems}
                                renderItem={(item) => (
                                    <List.Item>
                                        <List.Item.Meta
                                            title={<Text strong>{obtenerTextoEstado(item.estado)}</Text>}
                                            description={
                                                <>
                                                    <Text type="secondary">{item.fecha ? formatearFecha(item.fecha) : 'Fecha no disponible'}</Text>
                                                    {item.motivo && (
                                                        <div>
                                                            <Text type="secondary">Motivo: {item.motivo}</Text>
                                                        </div>
                                                    )}
                                                </>
                                            }
                                        />
                                    </List.Item>
                                )}
                            />
                        ) : (
                            <Text type="secondary">No hay historial de estados disponible para este turno.</Text>
                        )}
                    </Panel>
                </Collapse>
            </div>
        </Card>
    )
}

export default TurnoCardHistorial
