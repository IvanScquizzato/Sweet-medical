import React, { useState, useCallback, useEffect } from 'react';
import { Badge, Dropdown, Spin, Empty, Button, Tooltip } from 'antd';
import { toast } from '../../utils/toast.js';
import { BellOutlined, DeleteOutlined } from '@ant-design/icons';
import { notificacionService } from '../../services/notificacionService.js';
import './PanelNotificaciones.css';

const formatearFecha = (fecha) => {
    if (!fecha) return '';
    return new Date(fecha).toLocaleString('es-AR', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
    });
};

const PanelNotificaciones = () => {
    const [notificaciones, setNotificaciones] = useState([]);
    const [cargando, setCargando] = useState(false);
    const [abierto, setAbierto] = useState(false);

    const noLeidasCount = notificaciones.filter((n) => !n.leida).length;

    const cargarNotificaciones = useCallback(async () => {
        setCargando(true);
        try {
            const [noLeidas, leidas] = await Promise.all([
                notificacionService.getNoLeidas(),
                notificacionService.getLeidas(),
            ]);
            const todas = [...noLeidas, ...leidas].sort(
                (a, b) => new Date(b.fechaHoraCreacion) - new Date(a.fechaHoraCreacion)
            );
            setNotificaciones(todas);
        } catch (error) {
            toast.error(error.message || 'Error al cargar notificaciones');
        } finally {
            setCargando(false);
        }
    }, []);

    useEffect(() => {
        cargarNotificaciones();
    }, [cargarNotificaciones]);

    const handleOpenChange = (open) => {
        setAbierto(open);
        if (open) {
            cargarNotificaciones();
        }
    };

    const handleToggleLeida = async (notif) => {
        try {
            const actualizada = notif.leida
                ? await notificacionService.marcarComoNoLeida(notif.id)
                : await notificacionService.marcarComoLeida(notif.id);

            setNotificaciones((prev) =>
                prev.map((n) => (n.id === actualizada.id ? { ...n, ...actualizada } : n))
            );
        } catch (error) {
            toast.error(error.message || 'Error al actualizar notificación');
        }
    };

    const handleEliminar = async (notifId, e) => {
        e?.stopPropagation();
        try {
            await notificacionService.eliminar(notifId);
            setNotificaciones((prev) => prev.filter((n) => n.id !== notifId));
        } catch (error) {
            toast.error(error.message || 'Error al eliminar notificación');
        }
    };

    const handleEliminarTodas = async (e) => {
        e?.stopPropagation();
        try {
            await notificacionService.eliminarTodas();
            setNotificaciones([]);
        } catch (error) {
            toast.error(error.message || 'Error al eliminar las notificaciones');
        }
    };

    const dropdownContent = (
        <div className="panel-notificaciones-dropdown">
            <div className="panel-notificaciones-header">
                <span>Notificaciones</span>
                {notificaciones.length > 0 && (
                    <Tooltip title="Eliminar todas">
                        <Button
                            type="text"
                            size="small"
                            danger
                            icon={<DeleteOutlined />}
                            aria-label="Eliminar todas las notificaciones"
                            onClick={handleEliminarTodas}
                        />
                    </Tooltip>
                )}
            </div>
            {cargando ? (
                <div className="panel-notificaciones-loading">
                    <Spin aria-label="Cargando notificaciones" />
                </div>
            ) : notificaciones.length === 0 ? (
                <Empty
                    image={Empty.PRESENTED_IMAGE_SIMPLE}
                    description="No hay notificaciones"
                    style={{ padding: '24px 0' }}
                />
            ) : (
                notificaciones.map((notif) => (
                    <div
                        key={notif.id}
                        className={`panel-notificaciones-item ${
                            notif.leida
                                ? 'panel-notificaciones-item--leida'
                                : 'panel-notificaciones-item--no-leida'
                        }`}
                        onClick={() => handleToggleLeida(notif)}
                        role="button"
                        tabIndex={0}
                        aria-label={notif.leida ? 'Marcar como no leída' : 'Marcar como leída'}
                        onKeyDown={(e) => {
                            if (e.key === 'Enter' || e.key === ' ') {
                                e.preventDefault();
                                handleToggleLeida(notif);
                            }
                        }}
                    >
                        <div className="panel-notificaciones-item-contenido">
                            <p className="panel-notificaciones-mensaje">{notif.mensaje}</p>
                            <p className="panel-notificaciones-fecha">
                                {formatearFecha(notif.fechaHoraCreacion)}
                            </p>
                        </div>
                        <Button
                            type="text"
                            size="small"
                            danger
                            icon={<DeleteOutlined />}
                            className="panel-notificaciones-eliminar"
                            aria-label="Eliminar notificación"
                            onClick={(e) => handleEliminar(notif.id, e)}
                        />
                    </div>
                ))
            )}
        </div>
    );

    return (
        <Dropdown
            open={abierto}
            onOpenChange={handleOpenChange}
            dropdownRender={() => dropdownContent}
            trigger={['click']}
            placement="bottomRight"
        >
            <span className="panel-notificaciones-trigger" aria-label="Ver notificaciones">
                <Badge count={noLeidasCount} size="small" offset={[-2, 2]}>
                    <BellOutlined style={{ fontSize: 20 }} aria-hidden="true" />
                </Badge>
            </span>
        </Dropdown>
    );
};

export default PanelNotificaciones;
