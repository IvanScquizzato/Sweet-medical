export class BaseRepository {
  /**
   * @param {import('mongoose').Model} model - El modelo de Mongoose
   */
  constructor(model) {
    this.model = model;
  }

  async create(data) {
    const document = new this.model(data);
    return await document.save();
  }

  async find(query = {}, options = {}) {
    const { page, pageSize, sort, projection, limit, skip } = options;

    if (page !== undefined || pageSize !== undefined) {
      const p = Math.max(1, parseInt(page) || 1);
      const ps = Math.max(1, parseInt(pageSize) || 10);
      const s = (p - 1) * ps;

      const [items, total] = await Promise.all([
        this.model.find(query, projection).sort(sort).skip(s).limit(ps).exec(),
        this.model.countDocuments(query).exec()
      ]);

      return {
        items,
        pagination: {
          totalItems: total,
          totalPages: Math.ceil(total / ps),
          currentPage: p,
          pageSize: ps
        }
      };
    }

    let queryBuilder = this.model.find(query, projection);
    if (sort) queryBuilder = queryBuilder.sort(sort);
    if (skip) queryBuilder = queryBuilder.skip(skip);
    if (limit) queryBuilder = queryBuilder.limit(limit);

    return await queryBuilder.exec();
  }

  async findByInclude(field, search,filters,options){
    await new Promise((resolve) => setTimeout(resolve, 1000));

    let pipeline = []
    if(field && search){
      // 1. Limpiamos el texto que escribió el usuario por si ÉL puso un acento (Ej: "Pérez" -> "Perez")
      const textoSinAcentos = search.normalize("NFD").replace(/[\u0300-\u036f]/g, "");

      // 2. Escapamos caracteres especiales (la seguridad que ya teníamos)
      const safeSearch = textoSinAcentos.replace(/[-[\]{}()*+?.,\\^$|#\s]/g, '\\$&');

      // 3. Convertimos cada vocal en un "grupo" de Regex que busque ambas versiones en la BD
      const regexAvanzada = safeSearch
        .replace(/a/gi, '[aáAÁ]')
        .replace(/e/gi, '[eéEÉ]')
        .replace(/i/gi, '[iíIÍ]')
        .replace(/o/gi, '[oóOÓ]')
        .replace(/u/gi, '[uúUÚ]');

      pipeline = [
        // campoFiltro o "nombre"
        {
        $match:{
          [field]: { 
            $regex: regexAvanzada, 
            $options: 'i' // Seguimos ignorando mayúsculas/minúsculas
        }}}
        
      ]
    }
    pipeline.push(
      {
        $lookup: {
          from: "especialidads",       
          localField: "especialidades", 
          foreignField: "_id",          
          as: "especialidades"   
        }
      },
      {
        $lookup: {
          from: "practicas",       
          localField: "practicas", 
          foreignField: "_id",          
          as: "practicas"   
        }
      },
      ...(filters ? filters : []),
        {$facet:{ 
          items:[
            {$skip: (options.page - 1) * options.pageSize},
            {$limit:
              options.pageSize
            }],
        cantidad:[{ $count: 'total' }]
      }})
    const result = (await this.model.aggregate(pipeline))[0];

    return {
        items:result.items,
        pagination: {
          totalItems: result.cantidad[0]?.total || 0,
          totalPages: (Math.ceil(result.cantidad[0]?.total || 0) / options.pageSize),
          currentPage: options.page,
          pageSize: options.pageSize
        }
      };
  }
  async findOne(query = {}, projection = {}) {
    return await this.model.findOne(query, projection).exec();
  }

  async findById(id) {
    return await this.model.findById(id).exec();
  }

  async update(id, data) {
    if (data === undefined && typeof id === 'object' && id !== null) {
      const obj = id;
      const targetId = obj.id || obj._id;
      const cleanObj = obj.toObject ? obj.toObject() : obj;
      const { _id, id: tempId, ...updateData } = cleanObj;
      return await this.model.findByIdAndUpdate(targetId, { $set: updateData }, { returnDocument: 'after' }).exec();
    }
    const { _id, ...updateData } = data || {};
    return await this.model.findByIdAndUpdate(id, { $set: updateData }, { returnDocument: 'after' }).exec();
  }

  async delete(id) {
    const result = await this.model.findByIdAndDelete(id).exec();
    return result !== null;
  }

  async count(query = {}) {
    return await this.model.countDocuments(query).exec();
  }

  async exists(query = {}) {
    const document = await this.model.exists(query).exec();
    return document !== null;
  }

  async save(document) {
    if (document && typeof document.save === 'function') {
      return await document.save();
    }
    return await this.create(document);
  }

  async deleteById(id) {
    return await this.delete(id);
  }
}
