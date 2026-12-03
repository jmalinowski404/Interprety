import { Request, Response } from "express";

import { OrderStatus } from "../models/OrderStatus";
import { ApiError } from "../utils/ApiError";
import { StatusCodes } from "http-status-codes";

export const GetOrderStatuses = async (req: Request, res: Response) => {
  const result = await OrderStatus.find();

  return res.status(StatusCodes.OK).json(result);
};
