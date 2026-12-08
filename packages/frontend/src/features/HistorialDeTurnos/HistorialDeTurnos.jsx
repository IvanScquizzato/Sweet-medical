import './HistorialDeTurnos.css';
import { useEffect, useState } from 'react';
import {Typography, Spin, Empty, message, Row, Col, Button, Space, Input, Pagination } from 'antd';
import TurnoCard from '../../components/TurnoCard/TurnoCard.jsx';
import { getTurnos } from '../../services/turnoService.js';
import { CloseCircleOutlined, QuestionCircleOutlined} from '@ant-design/icons'
import PanelFiltrosHistorial from '../../components/PanelFiltrosHistorial/PanelFiltrosHistorial.jsx';
import TurnoCardHistorial from '../../components/TurnoCardHistorial/TurnoCardHistorial.jsx';
import TurnoCardHistorialSkeleton from '../../components/TurnoCardHistorialSkeleton/TurnoCardHistorialSkeleton.jsx';
import { getHistorialTurnosPaciente, getPacienteByDNI } from '../../services/pacienteService.js';
import { toast } from '../../utils/toast.js';
import GrillaTurnos from '../../components/GrillaTurnos/GrillaTurnos.jsx';
import PaginacionTurnos from '../../components/PaginacionTurnos/PaginacionTurnos.jsx';
import { useAuth } from '../../hooks/useAuth.js';
const HistorialDeTurnos = () => {
    const { user } = useAuth();
    const [turnos, setTurnos] = useState([]);
    const [cargando, setCargando] = useState(false);
    const [filtros, setFiltros] = useState({sortOrder:'desc'});
    const [dni, setDni] = useState(undefined); //Dni enviado a backend
    const [dniInput, setDniInput] = useState(); //Dni cargado por el medico
    const [nombrePac, setNombrePac] = useState();

    const [error, setError] = useState(false);
    const [errorMensaje, setErrorMensaje] = useState('');
    // El paciente ve su propio historial; el médico busca por DNI de paciente
    const esPaciente = user?.rol === 'PACIENTE';


    const cargarTurnos = async () => {
        setCargando(true);
        setError(false);
        setErrorMensaje('');
        const idRolDeUsuario = esPaciente ? user?.pacienteId : user?.medicoId;

        if (!idRolDeUsuario) {
            setCargando(false);
            return;
        }

        if (!dni && !esPaciente) {
            setCargando(false);
            return;
        }
        getHistorialTurnosPaciente(idRolDeUsuario, dni, filtros)
            .then((resultado) => {
                setTurnos(resultado);
            
            })
            .catch((err) => {
                console.error('Error cargando turnos:', err);
                const mensaje = err.message || 'Error al cargar los turnos';
                toast.error(mensaje);
                setError(true);
                setErrorMensaje(mensaje);
                setNombrePac(undefined)
                setTurnos([]);
            })
            .finally(() => {
                setCargando(false);
            });
                    
    };
    useEffect(() => {
        if (esPaciente) {
            if (user?.pacienteId) {
                cargarTurnos();
            }
            return;
        }

        if (dni) {
            cargarPaciente();
            cargarTurnos();
        }
    }, [dni, filtros, esPaciente, user?.pacienteId, user?.medicoId]);

    useEffect(() => {
        if(dni){
            cargarPaciente()
        }
        else{
            setNombrePac(undefined)
        }

    }, [dni])

    const cargarPaciente = async() => {
        getPacienteByDNI(dni).
        then((paciente) => {
            if(paciente){
                setNombrePac(paciente.nombre)
            }})
        .catch((err) =>{}) //No hace nada, deja que falle el cargar turnos
    }
    const handleBuscarClick = () => {
        if(dni == ''){
            console.log(dni)
            setTurnos([])
        }
        if(dni == dniInput){
            cargarTurnos()
            
        }else{

            setDni(dniInput)
        }

    }

    const limpiarFiltros = () => {
        setFiltros({});
    };
    let mensajeTrasCarga
    if(esPaciente){
       mensajeTrasCarga = <p className='mensaje-sin-turnos'> No se encontraron turnos que coincidan con los filtros de búsqueda </p>
    }
    else{
        mensajeTrasCarga = dni? <p className='mensaje-sin-turnos'> No se encontraron turnos que coincidan con los filtros de búsqueda</p>
                                : <p className='mensaje-sin-turnos'> Ingrese DNI de paciente</p>
    }
    return (
        <div className="historial-turnos-container">
            <h1>Historial de Turnos</h1>
            <PanelFiltrosHistorial 
                filtros={filtros}
                setFiltros={setFiltros}
                limpiarFiltros={limpiarFiltros}
            ></PanelFiltrosHistorial>
            {!esPaciente && (
                <div style={{ marginBottom: 20 }}>
                    <Input
                        placeholder="Ingresa DNI de paciente"
                        value={dniInput}
                            onChange={(e) => setDniInput(e.target.value)}
                            onPressEnter={handleBuscarClick}
                            maxLength={10}
                            style={{ maxWidth: 300 }}
                        />
                    <Button onClick={handleBuscarClick}> 
                        <span>Buscar</span>
                    </Button>
                </div>
                
                
            )
            }
            
            {!esPaciente && nombrePac ? (
                <h3 className="Nombre-Paciente">
                    Paciente: {nombrePac}
                </h3>
            ) : null}
            {!error ? (turnos && turnos.turnos && turnos.turnos.length > 0 && !cargando ? (
                <GrillaTurnos ariaLabel="Historial de turnos">
                    {turnos.turnos.map((turno) => (
                        <TurnoCardHistorial key={turno.turnoId} turno={turno} />
                    ))}
                </GrillaTurnos>
            ) : (cargando ? (
                <GrillaTurnos ariaLabel="Cargando historial de turnos">
                    {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((key) => (
                        <TurnoCardHistorialSkeleton key={key} />
                    ))}
                </GrillaTurnos>
            ) : mensajeTrasCarga))
                : <div><CloseCircleOutlined style={{ margin: 'auto', display: 'block' }} /><p style={{ textAlign: 'center' }}>{errorMensaje || 'Se produjo un error interno del servidor. Intente más tarde.'}</p></div>}
            {!error && turnos?.turnos?.length > 0 && (
                <PaginacionTurnos
                    current={filtros.page || 1}
                    total={turnos.total || 0}
                    pageSize={turnos.limit || 9}
                    onChange={(page) => setFiltros({ ...filtros, page })}
                />
            )}
        </div>
    );
};

export default HistorialDeTurnos;
