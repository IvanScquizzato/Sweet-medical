import React from 'react';
import './PanelDeFiltros.css'
import { Select, DatePicker, ConfigProvider} from 'antd';
import { getMedicosSearch } from '../../services/medicoService';
import { getEspecialidadesSearch } from '../../services/especialidadService';
import { getPracticasSearch } from '../../services/practicaService';
import { getSedesSearch } from '../../services/sedeService';
import FiltrosOpciones from '../FiltrosOpciones/FiltrosOpciones.jsx'
const PanelDeFiltros = ({filtros, setFiltros})=>{
    return (
        <>


            
        <div className='filtros-container borde-y-sombra'>
            <h2 className='titulo'>Panel de filtros</h2>
            <div className='filtro-titulo-container'>
                <p id='label-filtro-especialidad' className='filtro-titulo'>Especialidad</p>
                <FiltrosOpciones 
                ariaLabeledBy='label-filtro-especialidad'
                filtros={filtros}
                setFiltros={setFiltros} 
                nombreFiltro="especialidadNombre" 
                funcDatos={getEspecialidadesSearch} 
                campoFiltro="nombre"
                placeholder="Especialidad"/>
            </div>
            <div className='filtro-titulo-container' >
                <p id='label-filtro-practica' className='filtro-titulo'>Practica</p>
                <FiltrosOpciones 
                ariaLabeledBy='label-filtro-practica'
                filtros={filtros}
                setFiltros={setFiltros} 
                nombreFiltro="practicaNombre" 
                funcDatos={getPracticasSearch} 
                campoFiltro="nombre"
                placeholder="Practica"/>
            </div>
            <div className='filtro-titulo-container' >
                <p id='label-filtro-sede' className='filtro-titulo'>Sede</p>
                <FiltrosOpciones
                ariaLabeledBy='label-filtro-sede' 
                filtros={filtros}
                setFiltros={setFiltros} 
                nombreFiltro="sedeNombre" 
                funcDatos={getSedesSearch} 
                campoFiltro="nombre"
                placeholder="Sede"/>
            </div>
            <div className='filtro-titulo-container'>
                <p id="label-filtro-medico" className='filtro-titulo'>Medico</p>
                <FiltrosOpciones 
                ariaLabeledBy='label-filtro-medico'
                filtros={filtros}
                setFiltros={setFiltros} 
                nombreFiltro="medicoNombre" 
                funcDatos={getMedicosSearch} 
                campoFiltro="nombre"
                placeholder="Medico"/>
            </div>
            

            <ConfigProvider
                theme={{
                    components: {
                    Select: {
                        colorBgContainer: 'rgb(248 250 252)', 
                    },
                    },
                }}
                >

            <div className='filtro-titulo-container'>
                <p id='label-filtro-orderar-por' className='filtro-titulo'>Ordernar por</p>
                <Select
                aria-labelledby='label-filtro-ordenar-por'
                className='filtro-opcion'
                style={{ width: '100%' }}
                defaultValue="fechaHora"
                options = {
                    [
                        {value:"fechaHora", label:"Fecha"},
                        {value:"costo", label:"Costo"}
                    ]
                }
                onChange={e=>setFiltros({...filtros, sortBy:e})}
                >
                </Select>
            </div>

            <div className='filtro-titulo-container'>
                <p id='label-filtro-orden' className='filtro-titulo'>Orden</p>
                <Select
                aria-labelledby='label-filtro-orden'
                className='filtro-opcion'
                style={{ width: '100%' }}
                defaultValue="asc"
                options = {
                    [
                        {value:"asc", label:"Ascendente"},
                        {value:"desc", label:"Descendente"}
                    ]
                }
                onChange={e=>setFiltros({...filtros, sortOrder:e})}
                >
                </Select>
            </div>
            
           </ConfigProvider>
            <div className='filtro-titulo-container'>
                <p id='label-filtro-fecha-desde' className='filtro-titulo'>Fecha desde</p>
                <ConfigProvider
                    theme={{
                    token: {
                        colorTextPlaceholder:'black'
                    },}}>
                    <DatePicker aria-labelledby='label-filtro-fecha-desde' className='filtro-opcion' placeholder='Cualquiera' 
                    onChange={d => setFiltros({...filtros, fechaDesde:d})} />
                </ConfigProvider>
            </div>
            <div className='filtro-titulo-container'>
                <p id='label-filtro-fecha-hasta' className='filtro-titulo'>Fecha hasta</p>
                <ConfigProvider
                    theme={{
                    token: {
                        colorTextPlaceholder:'black'
                    },}}>
                    <DatePicker aria-labelledby='aria-label-fecha-hasta' className='filtro-opcion' placeholder='Cualquiera' 
                    onChange={d => setFiltros({...filtros, fechaHasta:d})} />
                </ConfigProvider>
            </div>
            
        </div>
        </>
    )
}

export default PanelDeFiltros