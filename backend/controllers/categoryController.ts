import { Request, Response } from "express";
import { Category } from "../models/Category";
import { StatusCodes } from "http-status-codes/build/cjs/status-codes";

export const GetCategories = async (req: Request, res: Response) => {
    const result = await Category.find();

    return res.status(StatusCodes.OK).json(result);
}
