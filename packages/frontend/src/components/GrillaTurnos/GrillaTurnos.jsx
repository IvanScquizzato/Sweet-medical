import React from 'react';
import { Row, Col } from 'antd';

const GrillaTurnos = ({ children, ariaLabel, ariaLive = 'polite' }) => (
  <Row gutter={[16, 16]} aria-live={ariaLive} aria-label={ariaLabel} className="grilla-turnos">
    {React.Children.toArray(children).map((child) => (
      <Col key={child.key} xs={24} sm={24} md={12} lg={8}>
        {child}
      </Col>
    ))}
  </Row>
);

export default GrillaTurnos;
