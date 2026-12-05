import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { PaginationHandler } from '../extensions/paginationHandler';
import { PaginationParams } from '../models/helpers/pagination-params.model';
import { Observable } from 'rxjs';
import { PaginatedResult } from '../models/helpers/paginated-result.model';
import { Games } from '../models/games.model';
import { environment } from '../../environments/environment.development';
import { GameParams } from '../models/helpers/game-params';

@Injectable({
  providedIn: 'root'
})
export class GameService {
  http = inject(HttpClient);

  private readonly _baseApiUrl: string = environment.apiUrl + 'api/game/';
  private _paginationHandler = new PaginationHandler();

  getAllGames(gameParams: GameParams): Observable<PaginatedResult<Games[]>> {
    const params = this.getHttpParams(gameParams);

    return this._paginationHandler.getPaginatedResult<Games[]>(this._baseApiUrl + 'get-all', params);
  }
  getHttpParams(gameParams: GameParams): HttpParams {
    let params =  new HttpParams();

    params = params.append('pageSize', gameParams.pageSize);
    params = params.append('pageNumber', gameParams.pageNumber);
    params = params.append('orderBy', gameParams.orderBy);
    params = params.append('thenBy', gameParams.thenBy);
    params = params.append('minAge', gameParams.minAge);
    params = params.append('maxAge', gameParams.maxAge);
    params = params.append('minSize', gameParams.minSize);
    params = params.append('maxSize', gameParams.maxSize);
    params = params.append('tagMatchMode', gameParams.tagMatchMode);
    params = params.append('platformMatchMode', gameParams.platformMatchMode);

    if (gameParams.search) {
      params = params.append('search', gameParams.search);
    }

    gameParams.gameTags.forEach(tag => {
      params = params.append('gameTags', tag);
    });

    gameParams.platforms.forEach(platform => {
      params = params.append('platforms', platform);
    });

    return params;
  }
}
