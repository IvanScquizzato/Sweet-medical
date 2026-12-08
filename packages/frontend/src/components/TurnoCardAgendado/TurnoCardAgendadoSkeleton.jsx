import React from "react";
import { Card, Skeleton } from "antd";

const TurnoCardAgendadoSkeleton = () => {
  return (
    <Card
      className="turno-card-agendado borde-y-sombra-debil"
      title={<Skeleton.Input active size="small" style={{ width: 180 }} />}
    >
      <div style={{ marginBottom: 8 }}>
        <Skeleton.Input active style={{ width: "60%", height: 24 }} />
      </div>

      <div style={{ marginBottom: 12 }}>
        <Skeleton.Input active size="small" style={{ width: "45%", height: 20 }} />
      </div>

      <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 10 }}>
        <Skeleton.Avatar active shape="circle" style={{ width: 16, height: 16 }} />
        <Skeleton.Input active size="small" style={{ width: "50%", height: 16 }} />
      </div>

      <div style={{ marginBottom: 14 }}>
        <Skeleton.Input active size="small" style={{ width: "35%", height: 16 }} />
      </div>

      <div style={{ display: "flex", gap: 8 }}>
        <Skeleton.Button active size="small" style={{ width: 90, borderRadius: 6 }} />
        <Skeleton.Button active size="small" style={{ width: 90, borderRadius: 6 }} />
      </div>
    </Card>
  );
};

export default TurnoCardAgendadoSkeleton;
