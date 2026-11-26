import type { EventoInfo } from "./tipos.ts";

export abstract class ErroDeNegocio extends Error {
  readonly status: number;
  constructor(mensagem: string, status: number) {
    super(mensagem);
    this.name = new.target.name;
    this.status = status;
    Object.setPrototypeOf(this, new.target.prototype);
  }
}
export class DadosInvalidosErro extends ErroDeNegocio { constructor(mensagem: string) { super(mensagem, 400); } }
export class NaoEncontradoErro extends ErroDeNegocio { constructor(mensagem: string) { super(mensagem, 404); } }
export class PoltronaOcupadaErro extends ErroDeNegocio { constructor(mensagem: string) { super(mensagem, 409); } }
export class PagamentoErro extends ErroDeNegocio { constructor(mensagem: string) { super(mensagem, 502); } }

export class Evento {
  #poltronasVendidas = new Set<number>();
  constructor(
    public readonly id: number,
    public readonly nome: string,
    public readonly preco: number,
    public readonly capacidade: number,
  ) {
    if (!Number.isInteger(id) || id <= 0 || !nome || !Number.isFinite(preco) || preco <= 0 ||
        !Number.isInteger(capacidade) || capacidade <= 0) {
      throw new DadosInvalidosErro("dados do evento inválidos");
    }
  }
  get disponivel(): number { return this.capacidade - this.#poltronasVendidas.size; }
  reservar(poltronas: number[]): void {
    if (!Array.isArray(poltronas) || poltronas.length === 0 ||
        poltronas.some((p) => !Number.isInteger(p) || p < 1 || p > this.capacidade) ||
        new Set(poltronas).size !== poltronas.length) {
      throw new DadosInvalidosErro("lista de poltronas inválida");
    }
    if (poltronas.some((p) => this.#poltronasVendidas.has(p))) {
      throw new PoltronaOcupadaErro("uma ou mais poltronas já estão vendidas");
    }
    poltronas.forEach((p) => this.#poltronasVendidas.add(p));
  }
  liberar(poltronas: number[]): void {
    if (!Array.isArray(poltronas) || poltronas.some((p) => !this.#poltronasVendidas.has(p))) {
      throw new DadosInvalidosErro("não é possível liberar poltrona não vendida");
    }
    poltronas.forEach((p) => this.#poltronasVendidas.delete(p));
  }
  info(): EventoInfo {
    return { id: this.id, nome: this.nome, preco: this.preco, capacidade: this.capacidade, disponivel: this.disponivel };
  }
}
