import {
  createReservation,
  findReservation
} from "../services/reservation.service.js";

function isValidationError(message) {
  return (
    message.includes("obligatorio") ||
    message.includes("formato") ||
    message.includes("entero entre") ||
    message === "Empresa no disponible"
  );
}

export function createReservationsController(dependencies = {}) {
  const create = dependencies.createReservation ?? createReservation;
  const find = dependencies.findReservation ?? findReservation;

  return {
    async create(req, res, next) {
      try {
        const reservation = await create(req.body ?? {});
        return res.status(201).json({
          message: "Reserva creada correctamente",
          reservation
        });
      } catch (error) {
        if (error instanceof Error && isValidationError(error.message)) {
          return res.status(400).json({ error: error.message });
        }
        return next(error);
      }
    },

    async getByCode(req, res, next) {
      try {
        const reservation = await find({
          companyId: req.query.companyId,
          reservationCode: req.params.code
        });

        if (!reservation) {
          return res.status(404).json({ error: "Reserva no encontrada" });
        }

        return res.json({ reservation });
      } catch (error) {
        if (error instanceof Error && isValidationError(error.message)) {
          return res.status(400).json({ error: error.message });
        }
        return next(error);
      }
    }
  };
}

export const reservationsController = createReservationsController();
