import { Pagination } from 'antd';
import './PaginacionTurnos.css';

const PaginacionTurnos = ({ current = 1, total = 0, pageSize = 9, onChange }) => {
  if (!total) return null;

  return (
    <div className="paginacion-turnos">
      <Pagination
        current={current}
        showSizeChanger={false}
        onChange={onChange}
        total={total}
        pageSize={pageSize}
      />
    </div>
  );
};

export default PaginacionTurnos;
