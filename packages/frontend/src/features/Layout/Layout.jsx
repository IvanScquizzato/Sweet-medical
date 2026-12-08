import React from 'react';
import { Outlet, Link, useLocation, useNavigate } from "react-router-dom";
import { Layout as AntLayout, Menu, Button, Typography } from 'antd';
import { toast } from '../../utils/toast.js';
import { 
  HomeOutlined,
  SearchOutlined, 
  CalendarOutlined, 
  AppstoreOutlined, 
  HistoryOutlined, 
  CheckCircleOutlined,
  LogoutOutlined
} from '@ant-design/icons';
import PanelNotificaciones from '../../components/PanelNotificaciones/PanelNotificaciones.jsx';
import { useAuth } from '../../hooks/useAuth.js';
import './Layout.css';

const { Header, Content, Sider } = AntLayout;
const { Text } = Typography;

const Layout = () => {
    const location = useLocation();
    const navigate = useNavigate();
    const { user, logout } = useAuth();
    const [collapsed, setCollapsed] = React.useState(false);

    const handleLogout = async () => {
        try {
            await logout();
            navigate('/login', { replace: true });
        } catch {
            toast.error('Error al cerrar sesión');
        }
    };

    // Cada ítem declara qué roles pueden verlo; sin la clave'roles es visible para todos
    const menuItems = [
        {
            key: '/',
            icon: <HomeOutlined aria-hidden='true'/>,
            label: <Link to="/">Inicio</Link>,
        },
        {
            key: '/buscar-turnos',
            icon: <SearchOutlined aria-hidden='true'/>,
            label: <Link to="/buscar-turnos">Buscar Turnos</Link>,
            roles: ['PACIENTE'],
        },
        {
            key: '/gestionar-disponibilidad',
            icon: <CalendarOutlined aria-hidden='true'/>,
            label: <Link to="/gestionar-disponibilidad">Gestionar Disponibilidad</Link>,
            roles: ['MEDICO'],
        },
        {
            key: '/gestionar-servicios',
            icon: <AppstoreOutlined aria-hidden='true'/>,
            label: <Link to="/gestionar-servicios">Gestión de Servicios</Link>,
            roles: ['MEDICO'],
        },
        {
            key: '/historial-de-turnos',
            icon: <HistoryOutlined aria-hidden='true'/>,
            label: <Link to="/historial-de-turnos">Historial</Link>,
        },
        {
            key: '/turnos-reservados',
            icon: <CheckCircleOutlined aria-hidden='true'/>,
            label: <Link to="/turnos-reservados">Turnos Reservados</Link>,
        },
    ]
        .filter((item) => !item.roles || item.roles.includes(user?.rol))
        .map(({ roles, ...item }) => item);

    return (
        <AntLayout style={{ minHeight: '100vh' }}>
            <Sider 
                collapsible 
                collapsed={collapsed} 
                onCollapse={(value) => setCollapsed(value)} 
                theme="dark" 
                breakpoint="lg"
            >
                <div style={{ 
                    height: '64px', 
                    margin: 0, 
                    background: '#fff',
                    display: 'flex', 
                    alignItems: 'center', 
                    justifyContent: 'center', 
                    overflow: 'hidden',
                    padding: collapsed ? '8px' : '0 12px',
                    transition: 'all 0.2s',
                    borderRight: '1px solid #e8e8e8',
                    borderBottom: '1px solid #e8e8e8'
                }}>
                    <img 
                        src={collapsed ? "/icono-sweet-medical.png" : "/logo-sweet-medical.png"} 
                        alt="Sweet Medical Logo" 
                        style={{ 
                            maxHeight: '100%', 
                            maxWidth: '100%', 
                            objectFit: 'contain',
                            transition: 'all 0.2s'
                        }} 
                    />
                </div>
                <Menu 
                    theme="dark" 
                    mode="inline" 
                    selectedKeys={[location.pathname]} 
                    items={menuItems} 
                />
            </Sider>
            <AntLayout>
                <Header className="layout-header">
                    <div className="layout-header-actions">
                        <PanelNotificaciones />
                        <Text>{user?.nombreUsuario}</Text>
                        <Button
                            type="text"
                            icon={<LogoutOutlined aria-hidden="true" />}
                            onClick={handleLogout}
                        >
                            Cerrar sesión
                        </Button>
                    </div>
                </Header>
                <Content className="layout-content">
                    <Outlet />
                </Content>
            </AntLayout>
        </AntLayout>
    );
};

export default Layout;