export interface UsuarioDto {
  id: number;
  nombre: string;
  email: string;
  activo: boolean;
}

export interface UsuarioCreateInput {
  nombre: string;
  email: string;
  password: string;
}

export interface UsuarioUpdateInput {
  nombre: string;
  email: string;
}

export interface ListadoUsuariosResponse {
  items: UsuarioDto[];
}
