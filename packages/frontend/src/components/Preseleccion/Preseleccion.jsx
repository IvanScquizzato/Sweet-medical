import React from 'react';
import { Button, Card , Typography, Modal} from 'antd';
import './Preseleccion.css'
import TurnoCardPreseleccion from '../TurnoCardPreseleccion/TurnoCardPreseleccion';
import { VentanaReservaTurno } from '../VentanaReservaTurno/VentanaReservaTurno';
const { Title } = Typography;


const Preseleccion = ({preseleccionados, setPreseleccionados, onReservaExitosa, onReservaFallida, appModal}) => {
    const [modal, contextHolder] = Modal.useModal();
    return (
        <>
        <Card 
        className='preseleccion borde-y-sombra'
        title='Preseleccion'
        styles={{
            header:{
                    fontFamily: 'var(--var-font-black-family)',
                    fontWeight: 'var(--var-font-black-weight)',
                    color:'black',
                    fontSize:'1rem'
            }
        }}
        actions={(preseleccionados.length >0 ? [
        <Button onClick={() => {
                modal.confirm({ ...VentanaReservaTurno(
                    preseleccionados,
                    () => onReservaExitosa?.(preseleccionados),
                    () => onReservaFallida?.(preseleccionados),
                    appModal,
                ), mask: { blur: true } });}}>Reservar</Button>]:[])}
        >
            <div aria-live='polite' className='lista-preseleccionados'>
                {preseleccionados.length > 0 ? preseleccionados.map(p=>(
                    <TurnoCardPreseleccion key={p.turnoId} turno={p} 
                    preseleccionados={preseleccionados} setPreseleccionados={setPreseleccionados}/>

                ))  : <Title className="turno-medico" level={5}>
                    Ninguna opcion seleccionada
                </Title>}
                {preseleccionados.length > 0 ? 
                <p className='preseleccion-total'>Total a abonar: 
                ${preseleccionados.map(t=>t.montoAPagar).reduce((acc, cur) => acc + cur, 0)}</p>:''}
            </div>
            
        </Card>
        {contextHolder}
        </>
    )
}
export default Preseleccion