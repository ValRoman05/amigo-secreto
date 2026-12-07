declare global {
	namespace App {
		interface Locals {
			user: {
				id: number;
				nombre: string;
				usuario: string;
				ya_giro: number;
				amigo_asignado_id: number | null;
			} | null;
		}
	}
}

export {};
