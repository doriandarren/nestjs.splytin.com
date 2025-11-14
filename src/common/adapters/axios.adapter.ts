import { Injectable, HttpException } from "@nestjs/common";
import axios, { AxiosInstance, AxiosRequestConfig } from "axios";
import { HttpAdapter } from "../interfaces/http-adapter.interface";


@Injectable()
export class AxiosAdapter implements HttpAdapter {

    
    private readonly axios: AxiosInstance;

    constructor() {
        this.axios = axios.create({
            //timeout: 60000, // 60 segundos de espera máximo
        });
    }

    async get<T>(url: string, config?: AxiosRequestConfig): Promise<T> {
        try {
            const { data } = await this.axios.get<T>(url, config);
            return data;
        } catch (error: any) {
            const status = error?.response?.status ?? 500;
            const message = error?.response?.data ?? error?.message ?? 'GET failed';
            console.error('❌ GET error:', { url, status, message });
            throw new HttpException(message, status);
        }
    }

    async post<T>(url: string, body?: any, config?: AxiosRequestConfig): Promise<T> {
        try {
            const { data } = await this.axios.post<T>(url, body, config);
            return data;
        } catch (error: any) {
            const status = error?.response?.status ?? 500;
            const message = error?.response?.data ?? error?.message ?? 'POST failed';
            console.error('❌ POST error:', { url, status, message });
            throw new HttpException(message, status);
        }
    }

}   
