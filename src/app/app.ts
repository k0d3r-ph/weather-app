import { Component, signal, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { RouterOutlet } from '@angular/router';
import { Weather } from './weather';
import { WeatherResponse, ForecastResponse } from './weather-interfaces';
import { forkJoin } from 'rxjs';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, FormsModule, CommonModule],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App implements OnInit {
  ngOnInit(): void {
    console.log('Componente carregado! Pedindo localização...');
    this.buscarLocalizacaoAtual();
  }

  protected readonly title = signal('Clima');
  protected readonly cidade = signal('');
  protected readonly dadosClima = signal<WeatherResponse | null>(null);
  protected readonly dadosPrevisao = signal<ForecastResponse | null>(null);
  protected readonly erroApi = signal<any | null>(null);
  protected readonly carregando = signal(false);

  constructor(private weatherService: Weather) {}

  buscarLocalizacaoAtual() {
    if (navigator.geolocation) {
      this.carregando.set(true);

      navigator.geolocation.getCurrentPosition(
        (posicao) => {
          const lat = posicao.coords.latitude;
          const lon = posicao.coords.longitude;
          const climaAtualCall = this.weatherService.buscarClimaPorCoords(lat, lon);
          const previsaoCall = this.weatherService.buscarPrevisaoPorCoords(lat, lon);
          console.log(`Localização: lat=${lat}, lon=${lon}`);

          forkJoin({
            clima: climaAtualCall,
            previsao: previsaoCall,
          }).subscribe({
            next: (respostas) => {
              this.dadosClima.set(respostas.clima);
              this.dadosPrevisao.set(respostas.previsao);

              this.carregando.set(false);
              this.cidade.set('');
            },

            error: (erro) => {
              this.erroApi.set(erro);
              this.carregando.set(false);
              this.cidade.set('');
            },
          });
        },

        (erro) => {
          console.error('Erro ao obter localização:', erro);

          const ultimaCidade = localStorage.getItem('ultimaCidadePesquisada');

          if (ultimaCidade) {
            console.log('Geolocalização falhou. Carregando última cidade:', ultimaCidade);
            this.cidade.set(ultimaCidade);
            this.pesquisarClima();
          } else {
            this.erroApi.set({
              error: {
                message: 'Não foi possível obter a localização. Por favor, digite uma cidade.',
              },
            });
            this.carregando.set(false);
          }
        }
      );
    } else {
      console.warn('Geolocalização não suportada pelo navegador');
      this.erroApi.set({
        error: { message: 'Geolocalização não suportada. Por favor, digite uma cidade.' },
      });
    }
  }

  pesquisarClima() {
    this.carregando.set(true);
    const cidade = this.cidade();
    this.dadosClima.set(null);
    this.dadosPrevisao.set(null);
    this.erroApi.set(null);

    const climaAtualCall = this.weatherService.buscarClima(cidade);
    const previsaoCall = this.weatherService.buscarPrevisao(cidade);

    forkJoin({
      clima: climaAtualCall,
      previsao: previsaoCall,
    }).subscribe({
      next: (respostas) => {
        this.dadosClima.set(respostas.clima);
        this.dadosPrevisao.set(respostas.previsao);

        this.carregando.set(false);
        this.cidade.set('');
        localStorage.setItem('ultimaCidadePesquisada', cidade);
      },
      error: (erro) => {
        this.erroApi.set({
          error: { message: 'Cidade não encontrada.' },
        });
        this.carregando.set(false);
        this.cidade.set('');
        console.error('Erro no forkJoin:', erro);
      },
    });
  }
}
