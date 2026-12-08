import React, { useState, useEffect } from 'react';
import { Tabs, Table, Button, Modal, Form, Input, InputNumber, Space, Popconfirm, Grid } from 'antd';
import { toast } from '../../utils/toast.js';
import { PlusOutlined, EditOutlined, DeleteOutlined } from '@ant-design/icons';
import { especialidadesService } from '../../services/especialidadesService';
import { practicasService } from '../../services/practicasService';
import './GestionServicios.css';
import { getServiciosMedico, addServicio } from '../../services/medicoService';
//import { getEspecialidadesSearch } from '../../services/especialidadService';
//import { getPracticasSearch } from '../../services/practicaService';
//import SelectConCargaDeOpciones from '../../components/SelectConCargaDeOpciones/SelectConCargaDeOpciones';
import { useAuth } from '../../hooks/useAuth.js';
const { TabPane } = Tabs;

function limpiarPalabra(palabra) {
  return palabra
    .toLowerCase() // Pasa a minúsculas
    .normalize("NFD") // Separa las letras de sus acentos
    .replace(/[\u0300-\u036f]/g, ""); // Elimina los acentos
}
const GestionServicios = () => {
    const { user } = useAuth();
    const medicoId = user?.medicoId;
    const [activeTab, setActiveTab] = useState('especialidades');
    const [form] = Form.useForm();

    const screens = Grid.useBreakpoint();
    const isMobile = typeof window !== 'undefined'
        ? (screens.xs !== undefined ? (screens.xs && !screens.sm) : window.innerWidth < 576)
        : false;
    
    // State
    const [data, setData] = useState([]);
    const [loading, setLoading] = useState(true);
    const [isModalVisible, setIsModalVisible] = useState(false);
    const [editingItem, setEditingItem] = useState(null);
    const [saving, setSaving] = useState(false);

    const fetchData = async () => {
        setLoading(true);
        try {
            const res = await getServiciosMedico(medicoId)
            if (activeTab === 'especialidades') {
                setData(res.especialidades);
            } else {
                setData(res.practicas);
            }
        } catch (error) {
            toast.error(`Error al cargar las ${activeTab}`);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [activeTab]);

    const showModal = (record = null) => {
        setEditingItem(record);
        if (record) {
            form.setFieldsValue(record);
        } else {
            form.resetFields();
        }
        setIsModalVisible(true);
    };

    const handleCancel = () => {
        setIsModalVisible(false);
        setEditingItem(null);
    };

    const handleSave = async () => {
        try {
            const values = await form.validateFields();
            setSaving(true);
            
            if (activeTab === 'especialidades') {
                if (editingItem) {
                    await especialidadesService.update(editingItem._id, values);
                } else {
                    const servicio = await especialidadesService.create(values);
                    await addServicio(medicoId, {id:servicio._id, tipo: 'ESPECIALIDAD'})
                }
            } else {
                if (editingItem) {
                    await practicasService.update(editingItem._id, values);
                } else {
                    const servicio = await practicasService.create(values);
                    await addServicio(medicoId, {id:servicio._id, tipo: 'PRACTICA'})
                }
            }
            
            toast.success(`${activeTab === 'especialidades' ? 'Especialidad' : 'Práctica'} guardada exitosamente`);
            await fetchData();
            setIsModalVisible(false);
        } catch (errorInfo) {
            console.error('Failed:', errorInfo);
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async (id) => {
        try {
            let res;
            if (activeTab === 'especialidades') {
                res = await especialidadesService.delete(id);
            } else {
                res = await practicasService.delete(id);
            }
            if (res && res.eliminada === false) {
                toast.warning(res.mensaje);
            } else {
                toast.success(`${activeTab === 'especialidades' ? 'Especialidad' : 'Práctica'} eliminada correctamente`);
            }
            await fetchData();
        } catch (error) {
            toast.error(error.message || 'Error al eliminar el servicio');
        }
    };

    const columnsEspecialidades = [
        { title: 'Nombre', dataIndex: 'nombre', key: 'nombre', sorter: (a, b) => a.nombre.localeCompare(b.nombre) },
        { title: 'Duración (mins)', dataIndex: 'duracionTurnoEnMins', key: 'duracionTurnoEnMins' },
        { title: 'Costo Consulta ($)', dataIndex: 'costoConsulta', key: 'costoConsulta', render: (val) => val != null ? `$${val.toLocaleString()}` : '-' },
        {
            title: 'Acciones', key: 'acciones', render: (_, record) => (
                <Space size="middle">
                    <Button type="text" icon={<EditOutlined />} onClick={() => showModal(record)} style={{ color: '#1890ff' }} aria-label={`Editar especialidad ${record.nombre}`} />
                    <Popconfirm title="¿Eliminar especialidad?" description="Se quitará de los turnos disponibles. ¿Estás seguro?" onConfirm={() => handleDelete(record._id)} okText="Sí, eliminar" cancelText="Cancelar">
                        <Button type="text" danger icon={<DeleteOutlined />} aria-label={`Eliminar especialidad ${record.nombre}`} />
                    </Popconfirm>
                </Space>
            ),
        },
    ];

    const columnsPracticas = [
        { title: 'Código', dataIndex: 'codigo', key: 'codigo' },
        { title: 'Nombre', dataIndex: 'nombre', key: 'nombre', sorter: (a, b) => a.nombre.localeCompare(b.nombre) },
        { title: 'Duración (mins)', dataIndex: 'duracionTurnoEnMins', key: 'duracionTurnoEnMins' },
        { title: 'Costo ($)', dataIndex: 'costo', key: 'costo', render: (val) => val != null ? `$${val.toLocaleString()}` : '-' },
        {
            title: 'Acciones', key: 'acciones', render: (_, record) => (
                <Space size="middle">
                    <Button type="text" icon={<EditOutlined />} onClick={() => showModal(record)} style={{ color: '#1890ff' }} aria-label={`Editar práctica ${record.nombre}`} />
                    <Popconfirm title="¿Eliminar práctica?" description="Se quitará de los médicos y turnos disponibles. ¿Estás seguro?" onConfirm={() => handleDelete(record.id)} okText="Sí, eliminar" cancelText="Cancelar">
                        <Button type="text" danger icon={<DeleteOutlined />} aria-label={`Eliminar práctica ${record.nombre}`} />
                    </Popconfirm>
                </Space>
            ),
        },
    ];

    const mobileColumnsEspecialidades = [
        {
            title: 'Especialidades',
            key: 'especialidadMobile',
            render: (_, record) => (
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%', padding: '4px 0' }}>
                    <div>
                        <div style={{ fontWeight: 'bold', color: '#111827', fontSize: '14px' }}>
                            {record.nombre}
                        </div>
                        <div style={{ color: '#4b5563', marginTop: '4px', fontSize: '13px' }}>
                            {record.duracionTurnoEnMins} mins | {record.costoConsulta != null ? `$${record.costoConsulta.toLocaleString()}` : '-'}
                        </div>
                    </div>
                    <Space size="small">
                        <Button type="text" icon={<EditOutlined />} onClick={() => showModal(record)} style={{ color: '#1890ff' }} aria-label={`Editar especialidad ${record.nombre}`} />
                        <Popconfirm title="¿Eliminar especialidad?" description="Se quitará de los médicos y turnos disponibles. ¿Estás seguro?" onConfirm={() => handleDelete(record.id)} okText="Sí, eliminar" cancelText="Cancelar">
                            <Button type="text" danger icon={<DeleteOutlined />} aria-label={`Eliminar especialidad ${record.nombre}`} />
                        </Popconfirm>
                    </Space>
                </div>
            ),
        }
    ];

    const mobileColumnsPracticas = [
        {
            title: 'Prácticas',
            key: 'practicaMobile',
            render: (_, record) => (
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%', padding: '4px 0' }}>
                    <div>
                        <div style={{ fontWeight: 'bold', color: '#111827', fontSize: '14px' }}>
                            {record.codigo ? `${record.codigo} - ` : ''}{record.nombre}
                        </div>
                        <div style={{ color: '#4b5563', marginTop: '4px', fontSize: '13px' }}>
                            {record.duracionTurnoEnMins} mins | {record.costo != null ? `$${record.costo.toLocaleString()}` : '-'}
                        </div>
                    </div>
                    <Space size="small">
                        <Button type="text" icon={<EditOutlined />} onClick={() => showModal(record)} style={{ color: '#1890ff' }} aria-label={`Editar práctica ${record.nombre}`} />
                        <Popconfirm title="¿Eliminar práctica?" description="Se quitará de los médicos y turnos disponibles. ¿Estás seguro?" onConfirm={() => handleDelete(record.id)} okText="Sí, eliminar" cancelText="Cancelar">
                            <Button type="text" danger icon={<DeleteOutlined />} aria-label={`Eliminar práctica ${record.nombre}`} />
                        </Popconfirm>
                    </Space>
                </div>
            ),
        }
    ];

    const tableColumnsEspecialidades = isMobile ? mobileColumnsEspecialidades : columnsEspecialidades;
    const tableColumnsPracticas = isMobile ? mobileColumnsPracticas : columnsPracticas;

    return (
        <div className="gestion-servicios-container">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                <h1 style={{ margin: 0, fontSize: '24px', fontWeight: 600 }}>Gestión de Servicios (Médico)</h1>
                <Button 
                    type="primary" 
                    icon={<PlusOutlined />} 
                    onClick={() => showModal()}
                    aria-label={activeTab === 'especialidades' ? 'Crear nueva especialidad' : 'Crear nueva práctica'}
                >
                    <span className="btn-text-responsive" aria-hidden="true">
                        {activeTab === 'especialidades' ? 'Nueva Especialidad' : 'Nueva Práctica'}
                    </span>
                </Button>
            </div>

            <Tabs defaultActiveKey="especialidades" onChange={(key) => setActiveTab(key)}>
                <TabPane tab="Mis Especialidades" key="especialidades">
                     <Table columns={tableColumnsEspecialidades} dataSource={data} rowKey="_id" pagination={{ pageSize: 8 }} loading={loading} scroll={isMobile ? undefined : { x: 800 }} />
                </TabPane>
                <TabPane tab="Mis Prácticas" key="practicas">
                    <Table columns={tableColumnsPracticas} dataSource={data} rowKey="_id" pagination={{ pageSize: 8 }} loading={loading} scroll={isMobile ? undefined : { x: 800 }} />
                </TabPane>
            </Tabs>

            <Modal
                title={editingItem ? "Editar" : "Nuevo"}
                open={isModalVisible}
                onOk={handleSave}
                onCancel={handleCancel}
                okText="Guardar"
                cancelText="Cancelar"
                confirmLoading={saving}
            >
                <Form form={form} layout="vertical">
                    
                    {activeTab === 'practicas' && (
                        <Form.Item name="codigo" label="Código" rules={[{ required: true, message: 'Requerido' },
                            {
                                validator: (_, value) =>{
                                    console.log(editingItem)
                                    if (!editingItem && value && data.map(d=>limpiarPalabra(d.codigo)).includes(limpiarPalabra(value)))
                                    {
                                        return Promise.reject(new Error('Ya hay un servicio con este codigo'))
                                    }
                                    return Promise.resolve()
                                }
                            }
                        ]}>
                            <Input placeholder="Ej: PR-001" />
                        </Form.Item>
                    )}
                    <Form.Item name="nombre" label="Nombre" rules={[{ required: true, message: 'Requerido' },
                        {
                                validator: (_, value) =>{
                                    if (!editingItem && value && data.map(d=>limpiarPalabra(d.nombre)).includes(limpiarPalabra(value)))
                                    {
                                        return Promise.reject(new Error('Ya hay un servicio con este nombre'))
                                    }
                                    return Promise.resolve()
                                }
                            }
                    ]}>
                        {/*<SelectConCargaDeOpciones 
                            datoSelect={Form.useWatch('nombre', form)} 
                            setDatoSelect={(servicioId) => {form.setFieldValue('nombre', servicioId)}}
                            funcDatos={
                                (activeTab === 'practicas' ? 
                                    async (search, page) => {
                                        const practicas = await getPracticasSearch(search, 'nombre', {}, page)
                                        return {items: practicas.items.filter(p => !data.map(d => d._id).includes(p._id)),
                                             pagination:practicas.pagination}
                                    }
                                : async (search, page) => {
                                        const especialidades = await getEspecialidadesSearch(search, 'nombre', {}, page)
                                        return {items: especialidades.items.filter(p => !data.map(d => d._id).includes(p._id)),
                                             pagination:especialidades.pagination}
                                    })
                            }
                            campoAMostrar={'nombre'}
                            campoASeleccionar={'_id'}
                            campoPredeterminado={''}
                            placeholder={`Seleccionar ${activeTab === 'practicas' ? 'practica':'especialidad'}`}
                            ariaLabeledBy={`${activeTab === 'practica' ? 'practica':'especialidad'}`}
                            />*/}
                        {<Input placeholder={activeTab === 'especialidades' ? "Ej: Cardiología" : "Ej: Ecografía"} />}
                    </Form.Item>
                    
                    <Form.Item name="duracionTurnoEnMins" label="Duración del Turno (minutos)" rules={[{ required: true, message: 'Requerido' }]}>
                        <InputNumber style={{ width: '100%' }} min={5} step={5} />
                    </Form.Item>
                    <Form.Item name={activeTab === 'especialidades' ? 'costoConsulta' : 'costo'} label="Costo ($)" rules={[{ required: true, message: 'Requerido' }]}>
                        <InputNumber style={{ width: '100%' }} min={0} formatter={value => `$ ${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')} parser={value => value.replace(/\$\s?|(,*)/g, '')} />
                    </Form.Item>
                </Form>
            </Modal>
        </div>
    );
};

export default GestionServicios;