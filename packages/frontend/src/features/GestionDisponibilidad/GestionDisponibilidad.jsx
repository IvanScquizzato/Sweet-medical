import React, { useState, useEffect } from 'react';
import { Table, Card, Typography, Button, Modal, Form, TimePicker, Tag, Space, Tooltip, Empty, Alert, Checkbox, Row, Col, Grid } from 'antd';
import { toast } from '../../utils/toast.js';
import { PlusOutlined, DeleteOutlined, InfoCircleOutlined } from '@ant-design/icons';
import { disponibilidadService } from '../../services/disponibilidadService';
import SelectConCargaDeOpciones from '../../components/SelectConCargaDeOpciones/SelectConCargaDeOpciones.jsx';
import { getSedesSearch } from '../../services/sedeService.js';
import './GestionDisponibilidad.css';
import { useAuth } from '../../hooks/useAuth.js';


const { Title } = Typography;
const MAP_NUM_A_DIA = {
    0: 'DOMINGO',
    1: 'LUNES',
    2: 'MARTES',
    3: 'MIERCOLES',
    4: 'JUEVES',
    5: 'VIERNES',
    6: 'SABADO',
};
// Orden y etiquetas de días — el índice coincide con el número que espera el backend (0=Dom...6=Sab)
const DIAS_SEMANA = [
    { value: 0, label: 'Domingo' },
    { value: 1, label: 'Lunes' },
    { value: 2, label: 'Martes' },
    { value: 3, label: 'Miércoles' },
    { value: 4, label: 'Jueves' },
    { value: 5, label: 'Viernes' },
    { value: 6, label: 'Sábado' },
];

const DIA_LABEL = Object.fromEntries(DIAS_SEMANA.map(d => [d.value, d.label]));

const DIA_COLOR = {
    0: 'red',
    1: 'blue',
    2: 'geekblue',
    3: 'purple',
    4: 'magenta',
    5: 'volcano',
    6: 'orange',
};

const FORMAT_HORA = 'HH:mm';

const GestionDisponibilidad = () => {
    const { user } = useAuth();
    const medicoId = user?.medicoId;
    //const [especialidades, setEspecialidades] = useState([]);
    //const [practicas, setPracticas] = useState([]);

    //const [selectedService, setSelectedService] = useState(null); // formato: "tipo-id" e.g. "especialidad-1"
    //const [selectedServiceData, setSelectedServiceData] = useState(null); // objeto completo de la especialidad/práctica
    const [disponibilidad, setDisponibilidad] = useState([]);
    const [loadingDispo, setLoadingDispo] = useState(false);

    const [modalOpen, setModalOpen] = useState(false);
    const [savingModal, setSavingModal] = useState(false);
    const [form] = Form.useForm();

    /*
    useEffect(() => {
        const fetchCatalogos = async () => {
            setLoading(true);
            try {
                const [esp, prac] = await Promise.all([
                    especialidadesService.getAll(),
                    practicasService.getAll()
                ]);

                setEspecialidades(esp);
                setPracticas(prac);

                const medicosRes = await fetch(`${API_BASE_URL}/medicos`);
                const medicos = await medicosRes.json();
            } catch (error) {
                toast.error('Error al cargar la lista de servicios');
            } finally {
                setLoading(false);
            }
        };
        fetchCatalogos();
    }, []);
    */
   useEffect(()=>{
    refreshDisponibilidad()
   },[])
/*
    const handleServiceChange = async (value) => {
        setSelectedService(value);
        if (!value) {
            setDisponibilidad([]);
            setSelectedServiceData(null);
            return;
        }

        const [tipo, idStr] = value.split('-');
        const id = idStr;

        if (tipo === 'especialidad') {
            setSelectedServiceData(especialidades.find(e => String(e.id || e._id) === id) || null);
        } else {
            setSelectedServiceData(practicas.find(p => String(p.id || p._id) === id) || null);
        }

        setLoadingDispo(true);
        try {
            const data = await disponibilidadService.getDisponibilidad(medicoId);
            setDisponibilidad(data);
        } catch (error) {
            toast.error('Error al cargar la disponibilidad');
        } finally {
            setLoadingDispo(false);
        }
    };
*/
    const refreshDisponibilidad = async () => {
        //if (!selectedService) return;
        //const [tipo, id] = selectedService.split('-');
        setLoadingDispo(true);
        try {
            await new Promise(resolve => setTimeout(resolve, 1000))
            const data = await disponibilidadService.getDisponibilidad(medicoId);
            setDisponibilidad(data);
        } catch (error) {
            toast.error('Error al actualizar la disponibilidad');
        } finally {
            setLoadingDispo(false);
        }
    };
    
    const handleOpenCreate = () => {
        //form.resetFields();
        setModalOpen(true);
    };

    const handleModalClose = () => {
        form.resetFields();
        setModalOpen(false);
    };

    const handleModalSubmit = async () => {
        //if (!selectedService) return;
        try {
            
            const values = await form.validateFields();

            const payload = {
                diasSemana:            values.diasSemana,         // array de números [0-6]
                horaInicio:            values.horaInicio.format(FORMAT_HORA),
                horaFin:               values.horaFin.format(FORMAT_HORA),
                sede:                  values.sede,
            };
            setSavingModal(true);
            await disponibilidadService.create(medicoId, payload);
            toast.success('Disponibilidad guardada correctamente');
            handleModalClose();
            await refreshDisponibilidad();
        } catch (error) {
            if (error?.errorFields) return; 
            toast.error('Error al guardar la disponibilidad');
        } finally {
            setSavingModal(false);
        }
    };

    const handleDelete = async (record) => {
        if (!window.confirm('¿Eliminar el horario del ' + (DIA_LABEL[record.diaSemana] ?? record.diaSemana) + ' de ' + record.horaDesde + ' a ' + record.horaHasta + '?')) return;
        try {
            await disponibilidadService.delete(medicoId, record.id);
            toast.success('Horario eliminado');
            await refreshDisponibilidad();
        } catch (error) {
            toast.error('Error al eliminar el horario');
        }
    };
    
    const screens = Grid.useBreakpoint();
    const isMobile = typeof window !== 'undefined'
        ? (screens.xs !== undefined ? (screens.xs && !screens.sm) : window.innerWidth < 576)
        : false;

    const columns = [
        {
            title: 'Día de la Semana',
            dataIndex: 'diaSemana',
            key: 'diaSemana',
            render: (text) => <strong>{text}</strong>
        },
        {
            title: 'Hora Inicio',
            dataIndex: 'horaDesde',
            key: 'horaDesde',
        },
        {
            title: 'Hora Fin',
            dataIndex: 'horaHasta',
            key: 'horaHasta',
        },
        {
            title: 'Sede',
            dataIndex: 'sede',
            key: 'sede'
        },
        {
            title: 'Acciones',
            key: 'acciones',
            align: 'right',
            render: (_, record) => (
                <Space>
                    <Tooltip title="Eliminar horario">
                        <Button
                            icon={<DeleteOutlined />}
                            size="small"
                            danger
                            onClick={() => handleDelete(record)}
                            aria-label={`Eliminar horario de ${record.diaSemana} de ${record.horaDesde} a ${record.horaHasta}`}
                        />
                    </Tooltip>
                </Space>
            ),
        },
    ];

    const mobileColumns = [
        {
            title: 'Horarios Asignados',
            key: 'horarioMobile',
            render: (_, record) => (
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%', padding: '4px 0' }}>
                    <div>
                        <div style={{ fontWeight: 'bold', color: '#111827', fontSize: '14px' }}>
                            {record.diaSemana}
                        </div>
                        <div style={{ color: '#4b5563', marginTop: '4px', fontSize: '13px' }}>
                            {record.horaDesde} - {record.horaHasta} <br/>
                            {record.sede}
                        </div>
                    </div>
                    <Button
                        icon={<DeleteOutlined />}
                        size="middle"
                        danger
                        onClick={() => handleDelete(record)}
                        style={{ marginLeft: '12px' }}
                        aria-label={`Eliminar horario de ${record.diaSemana} de ${record.horaDesde} a ${record.horaHasta}`}
                    />
                </div>
            ),
        }
    ];

    const tableColumns = isMobile ? mobileColumns : columns;

    return (
        <div className="gestion-disponibilidad-container">
            <Title level={3} style={{ marginTop: 0, marginBottom: '24px' }}>Consultar Disponibilidad</Title>
            {/*
            <Card style={{ marginBottom: '24px' }}>
                <p style={{ marginBottom: '8px' }}>Seleccione una especialidad o práctica para ver los horarios asignados:</p>
                <Spin spinning={loading}>
                    <Select
                        style={{ width: '100%', maxWidth: '400px' }}
                        placeholder="Buscar servicio..."
                        onChange={handleServiceChange}
                        allowClear
                        showSearch
                        optionFilterProp="children"
                    >
                        <Select.OptGroup label="Especialidades">
                            {especialidades.map(esp => (
                                <Option key={`especialidad-${esp.id || esp._id}`} value={`especialidad-${esp.id || esp._id}`}>
                                    {esp.nombre}
                                </Option>
                            ))}
                        </Select.OptGroup>
                        <Select.OptGroup label="Prácticas">
                            {practicas.map(prac => (
                                <Option key={`practica-${prac.id || prac._id}`} value={`practica-${prac.id || prac._id}`}>
                                    {prac.codigo} - {prac.nombre}
                                </Option>
                            ))}
                        </Select.OptGroup>
                    </Select>
                </Spin>
            </Card>
            */}
            
                <Card
                    title="Horarios Disponibles"
                    bordered={false}
                    extra={
                        <Button
                            type="primary"
                            icon={<PlusOutlined />}
                            onClick={handleOpenCreate}
                            disabled={loadingDispo}
                            aria-label="Agregar nuevo horario de disponibilidad"
                        >
                            <span className="btn-text-responsive" aria-hidden="true">Agregar horario</span>
                        </Button>
                    }
                >
                    <Table
                        columns={tableColumns}
                        dataSource={disponibilidad}
                        rowKey="id"
                        loading={loadingDispo}
                        pagination={false}
                        scroll={isMobile ? undefined : { x: 600 }}
                        locale={{
                            emptyText:loadingDispo ? <div style={{ minHeight: '200px' }} />:
                             (
                                <Empty
                                    image={Empty.PRESENTED_IMAGE_SIMPLE}
                                    description="No hay disponibilidad configurada"
                                >
                                    <Button type="primary" icon={<PlusOutlined />} onClick={handleOpenCreate} aria-label="Agregar primer horario de disponibilidad">
                                        <span className="btn-text-responsive" aria-hidden="true">Agregar primer horario</span>
                                    </Button>
                                </Empty>
                            )
                        }}
                    />
                </Card>
            

             <Modal
                title="Agregar disponibilidad"
                open={modalOpen}
                onCancel={handleModalClose}
                onOk={handleModalSubmit}
                okText="Guardar"
                cancelText="Cancelar"
                confirmLoading={savingModal}
                destroyOnClose
            >
                <Alert
                    type="info"
                    icon={<InfoCircleOutlined />}
                    showIcon
                    style={{ marginBottom: '20px' }}
                    message="Los turnos ya reservados con fecha posterior no serán afectados. Solo impacta en turnos futuros en estado DISPONIBLE."
                />
                <Form form={form} layout="vertical">
                    <Form.Item
                        name="diasSemana"
                        label="Días de la semana"
                        rules={[{ required: true, message: 'Seleccione al menos un día' },
                            {
                                validator:(_, value) =>{
                                    if (disponibilidad.map(d=> d.diaSemana.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toUpperCase()).some(dia=>value.map(v=>MAP_NUM_A_DIA[v]).includes(dia))){
                                        return Promise.reject(new Error('Ya se definió disponibilidad para ese día'))
                                    }
                                    return Promise.resolve()
                                }
                            }
                        ]}
                    >
                        <Checkbox.Group>
                            <Space wrap>
                                {DIAS_SEMANA.map(d => (
                                    <Checkbox key={d.value} value={d.value}>
                                        <Tag color={DIA_COLOR[d.value]}>{d.label}</Tag>
                                    </Checkbox>
                                ))}
                            </Space>
                        </Checkbox.Group>
                    </Form.Item>

                    <Row gutter={16}>
                        <Col xs={24} sm={12}>
                            <Form.Item
                                name="horaInicio"
                                label="Hora inicio"
                                rules={[{ required: true, message: 'Requerido' }]}
                            >
                                <TimePicker format={FORMAT_HORA} minuteStep={15} style={{ width: '100%' }} />
                            </Form.Item>
                        </Col>

                        <Col xs={24} sm={12}>
                            <Form.Item
                                name="horaFin"
                                label="Hora fin"
                                rules={[
                                    { required: true, message: 'Requerido' },
                                    ({ getFieldValue }) => ({
                                        validator(_, value) {
                                            const desde = getFieldValue('horaInicio');
                                            if (!value || !desde || value.isAfter(desde)) {
                                                return Promise.resolve();
                                            }
                                            return Promise.reject(new Error('Debe ser posterior a la hora de inicio'));
                                        },
                                    }),
                                ]}
                            >
                                <TimePicker format={FORMAT_HORA} minuteStep={15} style={{ width: '100%' }} />
                            </Form.Item>
                        </Col>
                    </Row>
                    
                    <Form.Item
                        name="sede"
                        label="Sede"
                        rules={[{ required: true, message: 'Seleccione una sede' }]}
                    >
                        <SelectConCargaDeOpciones 
                            funcDatos={async (search, page) => await getSedesSearch(search, 'nombre', {}, page)}
                            campoAMostrar={'nombre'}
                            campoASeleccionar={'_id'}
                            campoPredeterminado={''}
                            placeholder={'Seleccionar sede'}
                            ariaLabeledBy={"Sede"}
                            />
                        {/* 
                        <Select placeholder="Seleccionar sede">
                            {medicoSedes.map(sede => (
                                <Option key={sede._id || sede} value={String(sede._id || sede)}>
                                    {sede.nombre || String(sede._id || sede)}
                                </Option>
                            ))}
                        </Select>
                        */}
                    </Form.Item>
                    {/*
                    {selectedServiceData && (
                        <Alert
                            type="success"
                            showIcon
                            message={`Duración del turno: ${selectedServiceData.duracionTurnoEnMins} minutos`}
                            style={{ marginTop: 4 }}
                        />
                    )}*/}
                </Form>
            </Modal>
        </div>
    );
};

export default GestionDisponibilidad;