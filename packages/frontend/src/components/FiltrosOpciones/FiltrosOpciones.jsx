import React, { useState, useEffect } from 'react';
import { Select, Spin, ConfigProvider, Pagination} from 'antd';
import './FiltrosOpciones.css'
import { CloseCircleOutlined} from '@ant-design/icons';
import SelectConCargaDeOpciones from '../SelectConCargaDeOpciones/SelectConCargaDeOpciones';
import Search from 'antd/es/transfer/search';
const FiltrosOpciones = ({filtros,setFiltros, nombreFiltro, funcDatos, campoFiltro, placeholder, ariaLabeledBy}) => {
    
    const setDato = (dato)=>{
        setFiltros(({ ...filtros, [nombreFiltro]: dato,page:1 }))
    }
    const  funcDatosSelect = async (search, pag) => {
        const datos = await funcDatos(search, campoFiltro, filtros,pag)
        console.log('Datos que llegan al select: '+datos)
        console.log('Nombre del select: '+nombreFiltro)
        const unicos = datos.items.filter((elemento, index, arrayOriginal) => {
        // Encuentra el índice del PRIMER elemento que tenga esta misma categoría
        const primerIndice = arrayOriginal.findIndex(e => e.nombre === elemento.nombre);
        
        // Si el índice actual es igual al primero que encontró, lo conservamos
        return primerIndice === index; 
        });
        return {items:unicos, pagination:datos.pagination}
    }
    return (
        <SelectConCargaDeOpciones 
            datoSelect={filtros[nombreFiltro]} 
            setDatoSelect={setDato}
            funcDatos={funcDatosSelect}
            campoAMostrar={campoFiltro}
            campoASeleccionar={campoFiltro}
            campoPredeterminado={'Cualquiera'}
            placeholder={placeholder}
            ariaLabeledBy={ariaLabeledBy}
            />

        

    )
    /*const [datos, SetDatos] = useState([])
    const [search, setSearch] = useState()
    const [opciones, setOpciones] = useState([])
    const [pag, setPag] = useState(1)
    const [scrollTerminado, setScrollTerminado] = useState(false)
    const [cargandoNuevos, setCargandoNuevos] = useState(false)
    const [cargandoMas, setCargandoMas] = useState(false);
    const [datosExtra, setDatosExtra] = useState([])
    const [error, setError] = useState(false)
    

    const manejarEscritura = (valorEscrito) => {
        if(valorEscrito !== '')
        setSearch(valorEscrito);
        else{
            setSearch(undefined)
        }
        
    };


    const manejarSeleccion =  (valorElegido) => {
            setFiltros({ ...filtros, [nombreFiltro]: (valorElegido === 'Cualquiera' ? null : valorElegido),page:1 });
            setSearch(undefined)
    };

    const manejarScroll = async (evento) => {
        const { scrollTop, offsetHeight, scrollHeight } = evento.target;

        if (scrollTop + offsetHeight >= scrollHeight - 10 && scrollTerminado ===false && !cargandoMas) {
            setCargandoMas(true);
            const datosCargados = await funcDatos(search, campoFiltro, filtros, pag+1)

            if(!datosCargados){
                    setCargandoNuevos(false)
                    setError(true)
                    return;
                }

            setDatosExtra([...datosExtra,...datosCargados.items])
            
            
            if(datosCargados.pagination.pageSize>datosCargados.items.length){
                setScrollTerminado(true)
            }
            setCargandoMas(false);
        }
    }
    useEffect(() => {
        const cargarOpcionesDeFiltros = () => {
            const listaOpciones = []
            if(!error &&!cargandoNuevos && datos && datos.items){
                let estaCualquiera = false
                if ('cualquiera'.includes(search?.toLowerCase()) || !search){
                    listaOpciones.push({value:'Cualquiera', label:'Cualquiera'})
                    estaCualquiera = true
                }
                
                listaOpciones.push(...(datos.items?.map((d)=>
                    ({value:d[campoFiltro], label:d[campoFiltro]}))) || [])
                listaOpciones.push(...(datosExtra?.map(d => 
                    ({value:d[campoFiltro], label:d[campoFiltro]}))) || [])
                setPag(Math.ceil((listaOpciones.length - (estaCualquiera ? 1:0))/datos.pagination.pageSize))

            }
            else if (!error && cargandoNuevos){

                listaOpciones.push({value:'cargando', disabled:true,label:<div style={{ 
                            textAlign: 'center', 
                            borderTop: (cargandoMas && '1px solid #f0f0f0'),
                            padding: '10px 0',
                            cursor:"default"
                        }}>
                        <Spin  /> 
                        </div>})
            }
            else{
                listaOpciones.push({value:'error', disabled:true, label:
                    <div style={{whiteSpace: 'normal'}}><CloseCircleOutlined style={{margin:'auto',display:'block'}}/><p role='alert' style={{textAlign:'center',textWrap: 'pretty'}}>Se produjo un error interno del servidor. Intente más tarde.</p></div>
                })
            }
            if (!error&&cargandoMas && !cargandoNuevos){
                listaOpciones.push({
                value: 'dummy_loader_item', 
                disabled: true, 
                label: (
                    <div style={{ textAlign: 'center', padding: '5px 0' , cursor:"default"}}>
                        <Spin size="small" />
                        <span style={{ marginLeft: 8, fontSize: 12, color: 'gray' }}>
                            Cargando más...
                        </span>
                    </div>
                )
            })
            } 
            setOpciones(listaOpciones)

        }
        cargarOpcionesDeFiltros();
    }, [datos, cargandoMas, cargandoNuevos, datosExtra, campoFiltro, error]);

    useEffect(() => {
        
        let ignorarRespuesta = false; 

        const temporizador = setTimeout(async () => {
            
            setCargandoNuevos(true); 
            
            try {
               
                const datosCargados = await funcDatos(search, campoFiltro,filtros, 1);
                
                if(!datosCargados){
                    setCargandoNuevos(false)
                    setError(true)
                    return;
                }

                if (!ignorarRespuesta) {
                    SetDatos(datosCargados);
                    setPag(1);
                    setScrollTerminado(false);
                    setDatosExtra([])
                 
                    setCargandoNuevos(false); 
                    
                }
            } catch (error) {
                console.error(error);
                if (!ignorarRespuesta) {
                    setCargandoNuevos(false);
                }
            }
        }, 500);

        
        return () => {
            clearTimeout(temporizador); // Cancelamos el temporizador
            ignorarRespuesta = true;    // ¡Desactivamos la actualización de estados para esta petición!
        };
    }, [search, campoFiltro, funcDatos, filtros]);


    const manejarEnter = (evento) => {
    
    const opcionesReales = opciones.filter(
        (opt) => !opt.disabled  && opt.value !== 'cargando'
    );

   
    if ((evento.key === 'Enter' || evento.key ==='Tab') && opcionesReales.length === 1) {
        evento.preventDefault(); 
        
        manejarSeleccion(opcionesReales[0].value); 
        setSearch(undefined); 
    }
};
    return (
        <ConfigProvider
            theme={{
                components: {
                Select: {
                    colorBgContainer: 'rgb(248 250 252)', 
                },
                },
            }}
            >
        <Select
            aria-labelledby={ariaLabeledBy}
            className='filtro-opcion'
            value={filtros[nombreFiltro] || 'Cualquiera'}
            showSearch
            onChange={e=>manejarSeleccion(e)}
            onSearch={e=>manejarEscritura(e)}
            options={opciones}
            style={{ width: '100%' }}
            placeholder={placeholder}
            filterOption={false}
            onPopupScroll={(e)=>manejarScroll(e)}
            defaultActiveFirstOption={true}
            searchValue={search || ''} 
            onInputKeyDown={manejarEnter}
           styles={{
                popup: {
                root: {
                    overscrollBehavior: 'contain'
                }
                }
            }}
            />
            </ConfigProvider>
    )
            */
}
export default FiltrosOpciones