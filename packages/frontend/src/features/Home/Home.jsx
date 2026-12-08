import React from 'react';
import { Link } from 'react-router-dom';
import { Typography, Row, Col, Card } from 'antd';
import {
    SearchOutlined,
    CalendarOutlined,
    AppstoreOutlined,
    HistoryOutlined,
    CheckCircleOutlined,
} from '@ant-design/icons';
import { useAuth } from '../../hooks/useAuth.js';
import './Home.css';

const { Title, Paragraph } = Typography;

const accesosRapidos = [
    {
        titulo: 'Buscar Turnos',
        descripcion: 'Encontrá y reservá turnos disponibles.',
        ruta: '/buscar-turnos',
        icono: <SearchOutlined className="home-card-icon" aria-hidden="true" />,
        roles: ['PACIENTE'],
    },
    {
        titulo: 'Gestionar Disponibilidad',
        descripcion: 'Configurá horarios y días de atención.',
        ruta: '/gestionar-disponibilidad',
        icono: <CalendarOutlined className="home-card-icon" aria-hidden="true" />,
        roles: ['MEDICO'],
    },
    {
        titulo: 'Gestión de Servicios',
        descripcion: 'Administrá especialidades y prácticas.',
        ruta: '/gestionar-servicios',
        icono: <AppstoreOutlined className="home-card-icon" aria-hidden="true" />,
        roles: ['MEDICO'],
    },
    {
        titulo: 'Historial',
        descripcion: 'Consultá el historial de turnos.',
        ruta: '/historial-de-turnos',
        icono: <HistoryOutlined className="home-card-icon" aria-hidden="true" />,
    },
    {
        titulo: 'Turnos Reservados',
        descripcion: 'Revisá tus turnos reservados.',
        ruta: '/turnos-reservados',
        icono: <CheckCircleOutlined className="home-card-icon" aria-hidden="true" />,
    },
];

const Home = () => {
    const { user } = useAuth();
    const accesosVisibles = accesosRapidos.filter(
        (acceso) => !acceso.roles || acceso.roles.includes(user?.rol)
    );
    return (
        <div className="home-container">
            <Title level={2} style={{ marginTop: 0 }}>
                Bienvenido a Sweet Medical
            </Title>
            <Paragraph type="secondary" style={{ marginBottom: 24 }}>
                Accedé rápidamente a las funcionalidades del sistema desde el panel principal.
            </Paragraph>

            <Row gutter={[16, 16]}>
                {accesosVisibles.map((acceso) => (
                    <Col xs={24} sm={12} lg={8} key={acceso.ruta}>
                        <Link to={acceso.ruta} className="home-card-link">
                            <Card hoverable>
                                {acceso.icono}
                                <Title level={4} style={{ margin: '0 0 8px' }}>
                                    {acceso.titulo}
                                </Title>
                                <Paragraph type="secondary" style={{ margin: 0 }}>
                                    {acceso.descripcion}
                                </Paragraph>
                            </Card>
                        </Link>
                    </Col>
                ))}
            </Row>
        </div>
    );
};

export default Home;
