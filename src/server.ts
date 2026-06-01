import express, {NextFunction, type Request, type Response} from "express";
import cors from "cors";
import "dotenv/config";
import {authRoutes} from "./routes/auth.js";
import {productsRoutes} from "./routes/products.js";
import {cartRoute} from "./routes/cart.js";
import {ordersRoute} from "./routes/orders.js";

const app = express();
const port = Number(process.env.PORT) || 5000;

app.use(cors({
    origin: ["http://localhost:4200", "http://127.0.0.1:4200"],
    credentials: true,
}))

app.use(express.json());

app.use('/api/auth', authRoutes);
app.use('/api/products', productsRoutes);
app.use('/api/cart', cartRoute);
app.use('/api/orders', ordersRoute);

app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
    console.error(err);
    const message = err instanceof Error ? err.message : "Internal Server Error";
    res.status(500).json({message})
})

app.listen(port, () => {
    console.log("API listening on port: " + port);
})