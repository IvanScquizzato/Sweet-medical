import React from 'react';
import { Card, Skeleton, Space } from 'antd';
const TurnoCardHistorialSkeleton = () => {
    
    return (
        <Card 
            className='turno-card-historial borde-y-sombra-debil' 
            hoverable
            style={{ cursor: 'default', minHeight: 260 }}

            title={<Skeleton.Input active size="small" style={{ width: 240 }} />}
            
            >
            <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 }}>
                    <Skeleton.Input active size="small" style={{ width: '65%', height: 20 }} />
                    <Skeleton.Button active size="small" style={{ width: 96, borderRadius: 999 }} />
                </div>

                <div style={{ marginBottom: 12 }}>
                    <Skeleton.Input active size="small" style={{ width: '90%', height: 18 }} />
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 14 }}>
                    <Skeleton.Avatar active shape="circle" style={{ width: 16, height: 16 }} />
                    <Skeleton.Input active size="small" style={{ width: '45%', height: 16 }} />
                </div>

                <div style={{ borderTop: '1px solid #f0f0f0', paddingTop: 12 }}>
                    <Skeleton.Input active size="small" style={{ width: '55%', height: 16 }} />
                </div>
            </div>
            </Card>
    )
}
export default TurnoCardHistorialSkeleton