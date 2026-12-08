import React, { useState, useEffect } from "react";
import { Typography, Empty, Modal, Form, Input, DatePicker } from "antd";
import GrillaTurnos from "../../components/GrillaTurnos/GrillaTurnos.jsx";
import { toast } from "../../utils/toast.js";
import TurnoCardAgendado from "../../components/TurnoCardAgendado/TurnoCardAgendado.jsx";
import TurnoCardAgendadoSkeleton from "../../components/TurnoCardAgendado/TurnoCardAgendadoSkeleton.jsx";
import dayjs from "dayjs";
import {
    cancelarTurnoPaciente,
    cancelarTurnoMedico,
    proponerCambioFecha,
    confirmarCambioFecha,
    rechazarCambioFecha,
    getTurnosReservadosPaciente,
    getTurnosReservadosMedico,
    realizarTurno,
    confirmarTurno,
} from "../../services/turnoService.js";
import { useAuth } from "../../hooks/useAuth.js";
import "./VerTurnosReservados.css";

const { Title } = Typography;
const { TextArea } = Input;

const VerTurnosReservados = () => {
  const { user } = useAuth();
  const rol = user?.rol === "MEDICO" ? "medico" : "paciente";
  const [turnos, setTurnos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [guardando, setGuardando] = useState(false);

  const [modalCancelacion, setModalCancelacion] = useState({ abierto: false, turnoId: null });
  const [motivoCancelacion, setMotivoCancelacion] = useState("");

  const [modalCambioFecha, setModalCambioFecha] = useState({ abierto: false, turnoId: null });
  const [formCambio] = Form.useForm();

  const [modalRechazar, setModalRechazar] = useState({ abierto: false, turnoId: null });
  const [formRechazar] = Form.useForm();

  useEffect(() => {
    setCargando(true);
    const fetchPromise = rol === "paciente"
      ? getTurnosReservadosPaciente(user.pacienteId)
      : getTurnosReservadosMedico(user.medicoId);

    fetchPromise
      .then((data) => {
        setTurnos(data || []);
      })
      .catch((err) => {
        console.error("Error fetching turnos:", err);
        setTurnos([]);
        toast.error("Error al cargar los turnos");
      })
      .finally(() => {
        setCargando(false);
      });
  }, [rol, user.medicoId, user.pacienteId]);

  const handleCancelar = (turnoId) => {
    setModalCancelacion({ abierto: true, turnoId });
  };

  const confirmarCancelacion = async () => {
    if (!motivoCancelacion.trim()) return;

    const turnoId = modalCancelacion.turnoId;
    setGuardando(true);

    try {
      const cancelPromise = rol === "paciente"
        ? cancelarTurnoPaciente(turnoId, motivoCancelacion)
        : cancelarTurnoMedico(user.medicoId, turnoId, motivoCancelacion);

      await cancelPromise;
      setTurnos((prev) => prev.map((t) => t.turnoId === turnoId ? { ...t, estado: "CANCELADO" } : t));
      setModalCancelacion({ abierto: false, turnoId: null });
      setMotivoCancelacion("");
      toast.success("Turno cancelado exitosamente");
    } catch (error) {
      toast.error(error.message || "Error al cancelar el turno");
    } finally {
      setGuardando(false);
    }
  };

  const cerrarModalCancelacion = () => {
    setModalCancelacion({ abierto: false, turnoId: null });
    setMotivoCancelacion("");
  };

  const handleSolicitarCambio = (turnoId) => {
    setModalCambioFecha({ abierto: true, turnoId });
  };

  const enviarCambioFecha = () => {
    formCambio.validateFields()
      .then((values) => {
        setGuardando(true);
        return proponerCambioFecha(
          modalCambioFecha.turnoId,
          values.nuevaFecha.toISOString(),
          values.motivo,
        ).then(() => {
          setTurnos((prev) =>
            prev.map((t) =>
              t.turnoId === modalCambioFecha.turnoId
                ? {
                    ...t,
                    propuestaPendiente: {
                      nuevaFecha: values.nuevaFecha.toISOString(),
                      motivo: values.motivo,
                      propuestaPor: rol,
                    },
                  }
                : t,
            ),
          );
          setModalCambioFecha({ abierto: false, turnoId: null });
          formCambio.resetFields();
          toast.success("Solicitud de cambio de fecha enviada");
        });
      })
      .catch((error) => {
        if (error?.errorFields) return;
        toast.error(error.message || "Error al enviar el cambio de fecha");
      })
      .finally(() => {
        setGuardando(false);
      });
  };

  const cerrarModalCambioFecha = () => {
    setModalCambioFecha({ abierto: false, turnoId: null });
    formCambio.resetFields();
  };

  const handleConfirmarCambio = (turnoId) => {
    confirmarCambioFecha(turnoId)
      .then(() => {
        setTurnos((prev) =>
          prev.map((t) => {
            if (t.turnoId !== turnoId) return t;
            return { ...t, fecha: t.propuestaPendiente.nuevaFecha, propuestaPendiente: null };
          }),
        );
        toast.success("Cambio de fecha confirmado");
      })
      .catch((error) => {
        toast.error(error.message || "Error al confirmar el cambio de fecha");
      });
  };

  const handleRechazarCambio = (turnoId) => {
    setModalRechazar({ abierto: true, turnoId });
  };

  const confirmarRechazo = () => {
    formRechazar.validateFields()
      .then((values) => {
        setGuardando(true);
        return rechazarCambioFecha(
          modalRechazar.turnoId,
          values.motivoRechazo,
        ).then(() => {
          setTurnos((prev) => prev.map((t) => t.turnoId === modalRechazar.turnoId ? { ...t, propuestaPendiente: null } : t));
          toast.info("Cambio de fecha rechazado");
        });
      })
      .catch((error) => {
        if (error?.errorFields) return;
        toast.error(error.message || "Error al rechazar el cambio de fecha");
      })
      .finally(() => {
        setGuardando(false);
        setModalRechazar({ abierto: false, turnoId: null });
        formRechazar.resetFields();
      });
  };

  const handleMarcarRealizado = (turnoId) => {
    realizarTurno(user.medicoId, turnoId)
      .then(() => {
        setTurnos((prev) => prev.map((t) => t.turnoId === turnoId ? { ...t, estado: "REALIZADO" } : t));
        toast.success("Turno marcado como realizado");
      })
      .catch((error) => {
        toast.error(error.message || "Error al marcar el turno como realizado");
      });
  };

  const handleConfirmarTurno = (turnoId) => {
    confirmarTurno(user.medicoId, turnoId)
      .then(() => {
        setTurnos((prev) => prev.map((t) => t.turnoId === turnoId ? { ...t, estado: "CONFIRMADO" } : t));
        toast.success("Turno confirmado exitosamente");
      })
      .catch((error) => {
        toast.error(error.message || "Error al confirmar el turno");
      });
  };

  const turnosActivos = turnos.filter((t) => t.estado === "RESERVADO" || t.estado === "CONFIRMADO");

  return (
    <div className="ver-turnos-container">
      <div className="ver-turnos-encabezado">
        <Title level={3} className="ver-turnos-titulo">
          Mis Turnos Agendados
        </Title>
      </div>

      {cargando ? (
        <GrillaTurnos ariaLabel="Cargando turnos">
          {[1, 2, 3].map((key) => (
            <TurnoCardAgendadoSkeleton key={key} />
          ))}
        </GrillaTurnos>
      ) : turnosActivos.length === 0 ? (
        <Empty description="No tenés turnos agendados" style={{ marginTop: 48 }} />
      ) : (
        <GrillaTurnos ariaLabel="Turnos agendados">
          {turnosActivos.map((turno) => (
            <TurnoCardAgendado
              key={turno.turnoId}
              turno={turno}
              rol={rol}
              onCancelar={handleCancelar}
              onSolicitarCambio={handleSolicitarCambio}
              onConfirmarCambio={handleConfirmarCambio}
              onRechazarCambio={handleRechazarCambio}
              onMarcarRealizado={handleMarcarRealizado}
              onConfirmarTurno={handleConfirmarTurno}
            />
          ))}
        </GrillaTurnos>
      )}

      <Modal
        title="Cancelar turno"
        open={modalCancelacion.abierto}
        onOk={confirmarCancelacion}
        onCancel={cerrarModalCancelacion}
        okText="Confirmar cancelación"
        cancelText="Volver"
        okButtonProps={{ danger: true, disabled: !motivoCancelacion.trim(), loading: guardando }}
      >
        <p>¿Estás seguro de que querés cancelar este turno? Esta acción no se puede deshacer.</p>
        <Form layout="vertical">
          <Form.Item label="Motivo de cancelación" required>
            <TextArea
              value={motivoCancelacion}
              onChange={(e) => setMotivoCancelacion(e.target.value)}
              placeholder="Ingresá el motivo de la cancelación"
              rows={3}
              aria-label="Motivo de cancelación"
              maxLength={300}
              showCount
            />
          </Form.Item>
        </Form>
      </Modal>

      <Modal
        title="Solicitar cambio de fecha"
        open={modalCambioFecha.abierto}
        onOk={enviarCambioFecha}
        onCancel={cerrarModalCambioFecha}
        okText="Enviar solicitud"
        cancelText="Cancelar"
        confirmLoading={guardando}
      >
        <Form form={formCambio} layout="vertical" style={{ marginTop: 12 }}>
          <Form.Item
            name="nuevaFecha"
            label="Nueva fecha y hora"
            rules={[{ required: true, message: "Seleccioná una nueva fecha" }]}
          >
            <DatePicker
              showTime={{ format: "HH:mm", minuteStep: 15 }}
              format="DD/MM/YYYY HH:mm"
              style={{ width: "100%" }}
              disabledDate={(current) => current && current < dayjs().startOf("day")}
              placeholder="Seleccioná fecha y hora"
              aria-label="Nueva fecha y hora del turno"
            />
          </Form.Item>
          <Form.Item name="motivo" label="Motivo del cambio" rules={[{ required: true, message: "Ingresá el motivo" }]}>
            <TextArea
              placeholder="¿Por qué necesitás cambiar la fecha?"
              rows={3}
              aria-label="Motivo del cambio de fecha"
              maxLength={300}
              showCount
            />
          </Form.Item>
        </Form>
      </Modal>

      <Modal
        title="Rechazar cambio de fecha"
        open={modalRechazar.abierto}
        onOk={confirmarRechazo}
        onCancel={() => { setModalRechazar({ abierto: false, turnoId: null }); formRechazar.resetFields(); }}
        okText="Rechazar"
        cancelText="Cancelar"
        okButtonProps={{ danger: true, loading: guardando }}
      >
        <Form form={formRechazar} layout="vertical" style={{ marginTop: 12 }}>
          <Form.Item
            name="motivoRechazo"
            label="Motivo del rechazo"
            rules={[{ required: true, message: "Ingresá el motivo del rechazo" }]}
          >
            <TextArea
              placeholder="¿Por qué rechazás el cambio de fecha?"
              rows={3}
              aria-label="Motivo del rechazo"
              maxLength={300}
              showCount
            />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default VerTurnosReservados;
