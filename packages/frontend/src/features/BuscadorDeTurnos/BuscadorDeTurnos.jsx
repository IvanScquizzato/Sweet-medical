import './BuscadorDeTurnos.css';
import React, { useState, useEffect } from 'react';
import { App } from 'antd';
import {getTurnos} from "../../services/turnoService.js"
import TurnoCard from '../../components/TurnoCard/TurnoCard.jsx';
import TurnoCardSkeleton from '../../components/TurnoCardSkeleton/TurnoCardSkeleton.jsx';
import PanelDeFiltros from '../../components/PanelDeFiltros/PanelDeFiltros.jsx';
import Preseleccion from '../../components/Preseleccion/Preseleccion.jsx';
import GrillaTurnos from '../../components/GrillaTurnos/GrillaTurnos.jsx';
import PaginacionTurnos from '../../components/PaginacionTurnos/PaginacionTurnos.jsx';
import { CloseCircleOutlined} from '@ant-design/icons';

const BuscadorDeTurnos = () => {
    const { modal: appModal } = App.useApp();
    const [turnos, setTurnos] = useState([])
    const [filtros, setFiltros] = useState({sortBy:'fechaHora', sortOrder:'asc'})
    const [cargandoTurnos, setCargandoTurnos] = useState(true)
    const [preseleccionados,setPreseleccionados] = useState([])
    const [error, setError] = useState(false)

    useEffect(()=>{
        const cargarTurnos = async () =>{
            setCargandoTurnos(true)
            const turnosCargados = await getTurnos(filtros)
            if (turnosCargados){
                setTurnos(turnosCargados)
                setCargandoTurnos(false)
            }
            else{
                setCargandoTurnos(false)
                setError(true)
            }

        }
        cargarTurnos()
    }, [filtros])

    const handleReservaExitosa = (turnosReservados) => {
        const idsReservados = turnosReservados.map(t => t.turnoId)
        setPreseleccionados(prev => prev.filter(t => !idsReservados.includes(t.turnoId)))
        setFiltros(prev => ({...prev}))
    }
    const handleReservaIncompleta = (turnosExitosos) => {
        const idsReservados = turnosExitosos.map(t => t.turnoId)
        setPreseleccionados(prev => prev.filter(t => !idsReservados.includes(t.turnoId)))
        setFiltros(prev => ({...prev}))
    }

    const handleReservaFallida = (turnosIntentados) => {
        const idsNoDisponibles = turnosIntentados.map(t => t.turnoId)
        setPreseleccionados(prev => prev.filter(t => !idsNoDisponibles.includes(t.turnoId)))
        setFiltros(prev => ({...prev}))
    }

    return (
        <div className='pagina-de-buscador'>
            <h1 className='buscador-turnos-titulos'>Buscar turnos</h1>
            <PanelDeFiltros filtros={filtros} setFiltros={setFiltros}></PanelDeFiltros>
            <h2 className='buscador-turnos-titulos'>Turnos disponibles</h2>
            <div className='turnos-y-preseleccion'>
                <div className='turnos-y-paginacion'>
                    {!error ? (turnos?.turnos?.length > 0 && !cargandoTurnos ? (
                        <GrillaTurnos ariaLabel='Turnos disponibles'>
                            {turnos.turnos.map((turno) => (
                                <TurnoCard
                                    key={turno.turnoId}
                                    turno={turno}
                                    preseleccionados={preseleccionados}
                                    setPreseleccionados={setPreseleccionados}
                                    onReservaExitosa={handleReservaExitosa}
                                    onReservaFallida={handleReservaFallida}
                                    appModal={appModal}
                                />
                            ))}
                        </GrillaTurnos>
                    ) : (cargandoTurnos ? (
                        <GrillaTurnos ariaLabel='Cargando turnos disponibles'>
                            {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((key) => (
                                <TurnoCardSkeleton key={key} />
                            ))}
                        </GrillaTurnos>
                    ) : (
                        <p className='turnos-no-encontrados'> No se encontraron turnos que coincidan con los filtros de búsqueda</p>
                    ))) : (
                        <div>
                            <CloseCircleOutlined aria-hidden="true" style={{ margin: 'auto', display: 'block' }} />
                            <p role='alert' style={{ textAlign: 'center' }}>Se produjo un error interno del servidor. Intente más tarde.</p>
                        </div>
                    )}
                    {!error && turnos?.turnos?.length > 0 && (
                        <PaginacionTurnos
                            current={filtros.page || 1}
                            total={turnos.total || 0}
                            pageSize={turnos.limit || 9}
                            onChange={(page) => setFiltros({ ...filtros, page })}
                        />
                    )}
                </div>
                <Preseleccion preseleccionados={preseleccionados} setPreseleccionados={setPreseleccionados}
                onReservaExitosa={handleReservaExitosa} onReservaFallida={handleReservaFallida} appModal={appModal}/>
                    
            </div>
        </div>
    );
};

export default BuscadorDeTurnos;