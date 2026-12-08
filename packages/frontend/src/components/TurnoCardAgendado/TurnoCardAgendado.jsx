import React from "react";
import { Card, Tag, Button, Typography, Alert, Space, Popconfirm, ConfigProvider } from "antd";
import { EnvironmentOutlined, ClockCircleOutlined } from "@ant-design/icons";
import "./TurnoCardAgendado.css";

const { Title, Text, Paragraph } = Typography;
const COLORES_ESTADO = {
  RESERVADO: "blue",
  CONFIRMADO: "green",
  CANCELADO: "red",
  REALIZADO: "default",
};

const LABELS_ESTADO = {
  RESERVADO: "Reservado",
  CONFIRMADO: "Confirmado",
  CANCELADO: "Cancelado",
  REALIZADO: "Realizado",
};

const TurnoCardAgendado = ({
  turno,
  rol,
  onCancelar,
  onSolicitarCambio,
  onConfirmarCambio,
  onRechazarCambio,
  onMarcarRealizado,
  onConfirmarTurno,
}) => {
  const formatearFecha = (fechaIso) => {
    const fecha = new Date(fechaIso);
    return fecha.toLocaleString("es-AR", {
      weekday: "long",
      day: "numeric",
      month: "long",
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    });
  };

  const propuesta = turno.propuestaPendiente;
  const propuestaEsPropia = propuesta?.propuestaPor === rol;
  return (
    <Card
      className="turno-card-agendado borde-y-sombra-debil"
      role="article"
      aria-label={`Turno con ${turno.medico.nombre}, ${formatearFecha(turno.fecha)}, estado: ${LABELS_ESTADO[turno.estado]}`}
      title={
        <div className="turno-card-agendado-header">
          <span className="turno-card-agendado-fecha">
            <ClockCircleOutlined aria-hidden="true" style={{ marginRight: 6 }} />
            {formatearFecha(turno.fecha)}
          </span>
          <Tag color={COLORES_ESTADO[turno.estado]}>{LABELS_ESTADO[turno.estado]}</Tag>
        </div>
      }
      styles={{
        header: {
          fontFamily: "ui-sans-serif, system-ui, sans-serif",
          fontWeight: "600",
          color: "rgb(100 116 139)",
          fontSize: "0.8rem",
          padding: "12px 16px",
        },
      }}
    >
      <Title
        level={5}
        style={{
          margin: 0,
          fontWeight: "var(--var-font-black-weight)",
          fontFamily: "var(--var-font-black-family)",
        }}
      >
        {(rol !== "medico")? (turno.medico.nombre) : (turno.paciente.nombre)}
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

      <div className="turno-card-agendado-sede">
        <EnvironmentOutlined aria-hidden="true" />
        <Text style={{ marginLeft: 8 }}>{turno.sede.nombre}</Text>
        <Text type="secondary" style={{ marginLeft: 4 }}>
          — {turno.sede.direccion}
        </Text>
      </div>

      <div className="turno-card-agendado-precio">
        <Text
          strong
          style={{
            fontFamily: "var(--var-font-black-family)",
            fontWeight: "var(--var-font-black-weight)",
          }}
        >
          Monto a pagar: ${turno.montoAPagar}
        </Text>
      </div>

      {propuesta && (
        <Alert
          style={{ marginTop: 12 }}
          type={propuestaEsPropia ? "info" : "warning"}
          showIcon
          message={
            propuestaEsPropia
              ? `Propuesta enviada: ${formatearFecha(propuesta.nuevaFecha)}`
              : `Cambio propuesto para: ${formatearFecha(propuesta.nuevaFecha)}`
          }
          description={`Motivo: ${propuesta.motivo}`}
          aria-live="polite"
        />
      )}

      <ConfigProvider theme={{ token: { colorPrimary: "#2E7D32" } }}>
        <Space style={{ marginTop: 14 }} wrap>
          {propuesta ? (
            propuestaEsPropia ? (
              <Text type="secondary" style={{ fontSize: "0.8rem" }}>
                Esperando respuesta de la otra parte…
              </Text>
            ) : (
              <>
                <Popconfirm
                  title="¿Confirmar cambio de fecha?"
                  description={`Nueva fecha: ${formatearFecha(propuesta.nuevaFecha)}`}
                  onConfirm={() => onConfirmarCambio(turno.turnoId)}
                  okText="Sí, confirmar"
                  cancelText="No"
                >
                  <Button
                    type="primary"
                    size="small"
                    aria-label={`Confirmar cambio de fecha del turno con ${turno.medico.nombre}`}
                  >
                    Confirmar cambio
                  </Button>
                </Popconfirm>
                <Popconfirm
                  title="¿Rechazar el cambio propuesto?"
                  onConfirm={() => onRechazarCambio(turno.turnoId)}
                  okText="Sí, rechazar"
                  cancelText="No"
                  okButtonProps={{ danger: true }}
                >
                  <Button
                    danger
                    size="small"
                    style={{ marginLeft: 12 }}
                    aria-label={`Rechazar cambio de fecha del turno con ${turno.medico.nombre}`}
                  >
                    Rechazar cambio
                  </Button>
                </Popconfirm>
              </>
            )
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {rol === "medico" && (
                <Space wrap>
                  {turno.estado === "RESERVADO" && (
                    <Popconfirm
                      title="¿Confirmar este turno?"
                      onConfirm={() => onConfirmarTurno(turno.turnoId)}
                      okText="Sí"
                      cancelText="No"
                    >
                      <Button type="primary" size="small" aria-label={`Confirmar el turno con ${turno.medico.nombre}`}>
                        Confirmar turno
                      </Button>
                    </Popconfirm>
                  )}
                  <Popconfirm
                    title="¿Marcar este turno como realizado?"
                    onConfirm={() => onMarcarRealizado(turno.turnoId)}
                    okText="Sí"
                    cancelText="No"
                  >
                    <Button
                      type="primary"
                      size="small"
                      aria-label={`Marcar como realizado el turno con ${turno.medico.nombre}`}
                    >
                      Marcar como realizado
                    </Button>
                  </Popconfirm>
                </Space>
              )}
              <Space wrap>
                <Button
                  size="small"
                  onClick={() => onSolicitarCambio(turno.turnoId)}
                  aria-label={`Solicitar cambio de fecha del turno con ${turno.medico.nombre}`}
                >
                  Cambiar fecha
                </Button>
                <Button
                  danger
                  size="small"
                  onClick={() => onCancelar(turno.turnoId)}
                  aria-label={`Cancelar turno con ${turno.medico.nombre}`}
                >
                  Cancelar turno
                </Button>
              </Space>
            </div>
          )}
        </Space>
      </ConfigProvider>
    </Card>
  );
};

export default TurnoCardAgendado;
