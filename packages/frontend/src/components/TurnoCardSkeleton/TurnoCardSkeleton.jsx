import React from 'react';
import {  Card, Skeleton } from 'antd';
const TurnoCardSkeleton = () => {
    
    return (
        <Card 
            className='turno-card' 

            title={<Skeleton.Input active size="small" style={{ width: 120 }} />}
            
            actions={[<Skeleton.Button active size="small" style={{ width: 80, borderRadius: 6 }} key="btn-skeleton" />]}
            >
            <div>
                
                <div style={{ marginBottom: 12 }}>
                <Skeleton.Input active style={{ width: '60%', height: 24 }} />
                </div>

                
                <div style={{ marginBottom: 12 }}>
                <Skeleton.Input active size="small" style={{ width: '85%', height:20 }} />
                </div>

                
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
                
                <Skeleton.Avatar active shape="circle" style={{ width: 16, height: 16 }} />
                <Skeleton.Input active size="small" style={{ width: '40%', height:16 }} />
                </div>

                
                <div className="turno-precio">
                <Skeleton.Input active size="small" style={{ width: '55%', height:16 }} />
                <Skeleton.Button active size="small" style={{ width: 70, height: 16, borderRadius: 4 }} /> 
                </div>
            </div>
            </Card>
    )
}
export default TurnoCardSkeleton