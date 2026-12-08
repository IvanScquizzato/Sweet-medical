import React, { useState, useEffect } from 'react';
import { Select, Spin, ConfigProvider} from 'antd';
import { CloseCircleOutlined} from '@ant-design/icons';
const SelectConCargaDeOpciones = ({value,onChange, datoSelect, setDatoSelect,  funcDatos, campoAMostrar, campoASeleccionar,campoPredeterminado, placeholder, ariaLabeledBy}) => {
    const [datos, SetDatos] = useState([])
    const [search, setSearch] = useState()
    const [opciones, setOpciones] = useState([])
    const [pag, setPag] = useState(1)
    const [scrollTerminado, setScrollTerminado] = useState(false)
    const [cargandoNuevos, setCargandoNuevos] = useState(false)
    const [cargandoMas, setCargandoMas] = useState(false);
    const [datosExtra, setDatosExtra] = useState([])
    const [error, setError] = useState(false)
    
    const valorActual = value !== undefined ? value : datoSelect;

    const manejarEscritura = (valorEscrito) => {
        if(valorEscrito !== '')
        setSearch(valorEscrito);
        else{
            setSearch(undefined)
        }
        
    };


    const manejarSeleccion =  (valorElegido, opcion) => {
        const valorFinal = opcion.value === campoPredeterminado ? null : opcion.value;
        
        // 1. Notificar a Form.Item el cambio de forma nativa
        if (onChange) {
            onChange(valorFinal);
        }
        
        // 2. Mantener la compatibilidad por si se usa sin Form.Item
        if (setDatoSelect) {
            setDatoSelect(valorFinal);
        }
        
        setSearch(undefined);
    };

    const manejarScroll = async (evento) => {
        const { scrollTop, offsetHeight, scrollHeight } = evento.target;

        if (scrollTop + offsetHeight >= scrollHeight - 10 && scrollTerminado ===false && !cargandoMas) {
            setCargandoMas(true);
            const datosCargados = await funcDatos(search, pag+1)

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
                if (campoPredeterminado !== '' && (campoPredeterminado.includes(search?.toLowerCase()) || !search)){
                    listaOpciones.push({value:campoPredeterminado, label:campoPredeterminado})
                    estaCualquiera = true
                }
                
                listaOpciones.push(...(datos.items?.map((d)=>
                    ({value:d[campoASeleccionar], label:d[campoAMostrar]}))) || [])
                listaOpciones.push(...(datosExtra?.map(d => 
                    ({value:d[campoASeleccionar], label:d[campoAMostrar]}))) || [])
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
    }, [datos, cargandoMas, cargandoNuevos, datosExtra, error]);

    useEffect(() => {
        
        let ignorarRespuesta = false; 

        const temporizador = setTimeout(async () => {
            
            setCargandoNuevos(true); 
            
            try {
               
                const datosCargados = await funcDatos(search, 1);
                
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
    }, [search,  funcDatos]);


    const manejarEnter = (evento) => {
    
    const opcionesReales = opciones.filter(
        (opt) => !opt.disabled  && opt.value !== 'cargando'
    );

   
    if ((evento.key === 'Enter' || evento.key ==='Tab') && opcionesReales.length === 1) {
        evento.preventDefault(); 
        
        manejarSeleccion(opcionesReales[0].value, opcionesReales[0]); 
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
            value={valorActual || campoPredeterminado || undefined}
            showSearch
            onChange={(e, opcion)=>manejarSeleccion(e, opcion)}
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
}
export default SelectConCargaDeOpciones